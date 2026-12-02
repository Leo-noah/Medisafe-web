import importlib.util
import io
import json
import logging
import os
import time
import warnings
from pathlib import Path

from fastapi import File, HTTPException, UploadFile
from PIL import Image, ImageOps, UnidentifiedImageError

from hybrid import Reference, run_hybrid


MAX_UPLOAD_BYTES = 15 * 1024 * 1024
MAX_IMAGE_PIXELS = 25_000_000

logger = logging.getLogger("uvicorn.error")


def register(app, load_reader, lock, old_catalog):
    base = Path(__file__).resolve().parent

    catalog_path = Path(
        os.environ.get(
            "MEDISAFE_REFERENCE",
            str(
                base
                / "data"
                / "myanmar-200-general-information.json"
            ),
        )
    )

    model_path = Path(
        os.environ.get(
            "MEDISAFE_MODEL",
            str(
                base
                / "models"
                / "ingredient_strength_best.pt"
            ),
        )
    )

    reference = None
    detector = None
    loaded_signature = None

    def get_reference():
        nonlocal reference

        if reference is None:
            content = catalog_path.read_text(
                encoding="utf-8-sig"
            )

            reference = Reference(
                json.loads(content),
                old_catalog,
            )

        return reference

    def get_detector():
        nonlocal detector, loaded_signature

        if not model_path.is_file():
            return (
                None,
                "model_missing: place the two-class checkpoint "
                "in models/ingredient_strength_best.pt",
            )

        if importlib.util.find_spec("ultralytics") is None:
            return (
                None,
                "dependency_missing: install requirements-hybrid.txt",
            )

        try:
            signature = (
                str(model_path.resolve()),
                model_path.stat().st_mtime_ns,
            )

            if (
                detector is not None
                and signature == loaded_signature
            ):
                return detector, None

            from ultralytics import YOLO

            candidate = YOLO(str(model_path))

            expected_classes = {
                0: "ingredient",
                1: "strength",
            }

            if candidate.names != expected_classes:
                return (
                    None,
                    "wrong_model_classes: expected 0 ingredient, "
                    "1 strength; old drug-name model rejected",
                )

            detector = candidate
            loaded_signature = signature

            return detector, None

        except Exception as exc:
            logger.exception("Scanner detector loading failed")

            return (
                None,
                f"model_load_failed: {type(exc).__name__}",
            )

    @app.get("/hybrid-health")
    def hybrid_health():
        try:
            ref = get_reference()
            count = len(ref.rows)
            reference_error = None

        except Exception as exc:
            count = 0
            reference_error = (
                f"{type(exc).__name__}: "
                "reference file unavailable or invalid"
            )

        return {
            "version": "0.5.0",
            "reference_medicines": count,
            "reference_error": reference_error,
            "model_path": str(model_path),
            "model_file_exists": model_path.is_file(),
            "ultralytics_installed": (
                importlib.util.find_spec("ultralytics")
                is not None
            ),
            "model_classes_validated": detector is not None,
            "fallback": (
                "Full-image OCR only when detector is unavailable; "
                "explicitly reported in the scan result."
            ),
        }

    @app.post("/scan-hybrid")
    def scan_hybrid(
        file: UploadFile = File(...),
    ):
        started = time.perf_counter()

        # Read a bounded amount of uploaded data.
        try:
            data = file.file.read(
                MAX_UPLOAD_BYTES + 1
            )
        finally:
            file.file.close()

        if len(data) > MAX_UPLOAD_BYTES:
            raise HTTPException(
                status_code=413,
                detail="Image must be at most 15 MB.",
            )

        if not data:
            raise HTTPException(
                status_code=400,
                detail="Choose a non-empty image.",
            )

        # Avoid processing another image while OCR is busy.
        if not lock.acquire(blocking=False):
            raise HTTPException(
                status_code=429,
                detail=(
                    "Scanner is busy. "
                    "Wait for the current scan."
                ),
            )

        image = None

        try:
            image_started = time.perf_counter()

            try:
                with warnings.catch_warnings():
                    warnings.simplefilter(
                        "error",
                        Image.DecompressionBombWarning,
                    )

                    with Image.open(
                        io.BytesIO(data)
                    ) as source:
                        if (
                            source.width * source.height
                            > MAX_IMAGE_PIXELS
                        ):
                            raise ValueError(
                                "Image exceeds pixel limit"
                            )

                        image = ImageOps.exif_transpose(
                            source
                        ).convert("RGB")

            except (
                UnidentifiedImageError,
                OSError,
                ValueError,
                Image.DecompressionBombWarning,
                Image.DecompressionBombError,
            ) as exc:
                raise HTTPException(
                    status_code=400,
                    detail=(
                        "Upload a valid image "
                        "under 25 megapixels."
                    ),
                ) from exc

            image_seconds = (
                time.perf_counter() - image_started
            )

            # Load and cache the medicine reference.
            reference_started = time.perf_counter()

            try:
                ref = get_reference()

            except Exception as exc:
                logger.exception(
                    "Scanner reference loading failed"
                )

                raise HTTPException(
                    status_code=503,
                    detail=(
                        "Medicine reference JSON missing "
                        "or invalid. Check /hybrid-health."
                    ),
                ) from exc

            reference_seconds = (
                time.perf_counter() - reference_started
            )

            # Cached models are reused on later requests.
            model_started = time.perf_counter()

            model, detector_error = get_detector()
            reader = load_reader()

            model_seconds = (
                time.perf_counter() - model_started
            )

            scan_started = time.perf_counter()

            result = run_hybrid(
                image,
                reader,
                model,
                ref,
                detector_error,
            )

            scan_seconds = (
                time.perf_counter() - scan_started
            )

            total_seconds = (
                time.perf_counter() - started
            )

            result.update(
                version="0.5.0",
                image_size=list(image.size),
                reference_medicines=len(ref.rows),
                scan_mode="hybrid",
                ocr_engine="EasyOCR pretrained English",
            )

            # Keep run_hybrid's original timing fields.
            result["request_timing_seconds"] = {
                "image_prepare": round(
                    image_seconds, 3
                ),
                "reference_load": round(
                    reference_seconds, 3
                ),
                "model_load": round(
                    model_seconds, 3
                ),
                "scan": round(
                    scan_seconds, 3
                ),
                "total": round(
                    total_seconds, 3
                ),
            }

            logger.info(
                "SCAN TIMING | request=%s | pipeline=%s "
                "| crops=%s | yolo_used=%s",
                result["request_timing_seconds"],
                result.get("timing_seconds", {}),
                result.get("crops_processed", 0),
                result.get("yolo_used", False),
            )

            return result

        except HTTPException:
            raise

        except Exception as exc:
            logger.exception("Hybrid scan failed")

            raise HTTPException(
                status_code=503,
                detail=(
                    "Hybrid OCR failed. "
                    "Check the server terminal."
                ),
            ) from exc

        finally:
            if image is not None:
                image.close()

            lock.release()