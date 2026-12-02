"""Independent OCR passes; agreement is evidence, never verification."""

import re
import time
from decimal import Decimal

from catalog import normalize
from chemistry import extract


class Reference:
    def __init__(self, data, old_catalog):
        self.rows = data["medicines"]
        self.aliases = {}
        self.vocabulary = list(old_catalog)

        for row in self.rows:
            names = [
                item["name_en"]
                for item in row.get("ingredients", [])
                if item.get("name_en")
            ]

            for name in names:
                self.aliases[normalize(name)] = name
                self.vocabulary.append({
                    "ingredient": name,
                })

            if len(names) == 1:
                aliases = row.get("search_aliases", []) + [
                    row.get("generic_name_en", "")
                ]

                for alias in aliases:
                    if alias and re.search("[a-zA-Z]", alias):
                        self.aliases[normalize(alias)] = names[0]

                        self.vocabulary.append({
                            "ingredient": alias,
                        })

    def canonical(self, name):
        return self.aliases.get(
            normalize(name),
            name,
        )

    def parse(self, lines):
        return extract(
            "\n".join(item["text"] for item in lines),
            self.vocabulary,
            lines,
        )

    def information_name(self, name):
        # Link to general information only.
        # Preserve the original OCR name and strength.
        aliases = {
            normalize("Atorvastatin Calcium"): "Atorvastatin",
        }

        canonical = self.canonical(name)

        return aliases.get(
            normalize(canonical),
            canonical,
        )

    def matches(self, names):
        wanted = {
            normalize(self.information_name(name))
            for name in names
        }

        result = []

        for row in self.rows:
            actual = {
                normalize(
                    self.information_name(item["name_en"])
                )
                for item in row.get("ingredients", [])
                if item.get("name_en")
            }

            if wanted and actual == wanted:
                result.append({
                    "id": row["id"],
                    "key": row["catalogue_key"],
                    "generic_name": row["generic_name_en"],
                    "clinical_reviewed": row.get(
                        "review", {}
                    ).get("clinical_reviewed", False),
                    "product_verified": False,
                    "information_only": True,
                })

        return result


def strength_key(value):
    value = re.sub(r"\s+", "", value).lower()

    return re.sub(
        r"\d+(?:\.\d+)?",
        lambda match: format(
            Decimal(match.group()).normalize(),
            "f",
        ),
        value,
    )


def reconcile(crop, full, reference, crop_lines, full_lines):
    groups = {}

    for source, parsed in [
        ("yolo_crop", crop),
        ("full_image", full),
    ]:
        for item in parsed["ingredients"]:
            name = reference.canonical(item["name"])
            key = normalize(name)

            group = groups.setdefault(
                key,
                {
                    "ingredient": name,
                    "sources": [],
                    "strengths_by_source": {},
                    "evidence": [],
                },
            )

            if source not in group["sources"]:
                group["sources"].append(source)

            amounts = group["strengths_by_source"].setdefault(
                source,
                {},
            )

            for strength in item["observed_strengths"]:
                amounts.setdefault(
                    strength_key(strength),
                    strength,
                )

            group["evidence"].extend(
                dict(evidence, source=source)
                for evidence in item["evidence"]
            )

    candidates = []

    for group in groups.values():
        strength_sets = [
            set(amounts)
            for amounts in group["strengths_by_source"].values()
        ]

        values = {
            key: value
            for amounts in group["strengths_by_source"].values()
            for key, value in amounts.items()
        }

        conflict = len(values) > 1

        both = set(group["sources"]) == {
            "yolo_crop",
            "full_image",
        }

        strength_agrees = (
            both
            and len(strength_sets) == 2
            and len(values) == 1
            and strength_sets[0] == strength_sets[1]
        )

        group.update(
            strength=(
                next(iter(values.values()))
                if len(values) == 1
                else None
            ),
            strength_candidates=list(values.values()),
            agreement=(
                "ingredient_and_strength"
                if strength_agrees
                else "ingredient_only"
                if both
                else "single_source"
            ),
            status=(
                "strength_conflict"
                if conflict
                else "needs_confirmation"
            ),
            catalog_matches=reference.matches([
                group["ingredient"],
            ]),
            verified=False,
            needs_confirmation=True,
        )

        group["strengths_by_source"] = {
            source: list(amounts.values())
            for source, amounts
            in group["strengths_by_source"].items()
        }

        candidates.append(group)

    crop_names = {
        normalize(reference.canonical(item["name"]))
        for item in crop["ingredients"]
    }

    full_names = {
        normalize(reference.canonical(item["name"]))
        for item in full["ingredients"]
    }

    disagreement = bool(
        crop_names
        and full_names
        and crop_names != full_names
    )

    readable = any(
        re.search(r"[A-Za-z]{4}", item["text"])
        and (item.get("ocr_score") or 0) >= 0.35
        for item in crop_lines + full_lines
    )

    combination_matches = reference.matches([
        candidate["ingredient"]
        for candidate in candidates
    ])

    if not candidates:
        status = (
            "no_known_ingredient"
            if readable
            else "retake_image"
        )
    elif (
        any(
            candidate["status"] == "strength_conflict"
            for candidate in candidates
        )
        or disagreement
    ):
        status = "needs_review"
    elif (
        not any(
            candidate["catalog_matches"]
            for candidate in candidates
        )
        and not combination_matches
    ):
        status = "catalog_not_found"
    else:
        status = "needs_confirmation"

    return {
        "status": status,
        "confirmed": False,
        "candidates": candidates,
        "ingredient_disagreement": disagreement,
        "combination_catalog_matches": combination_matches,

        "unassigned_strengths": [
            dict(strength, source=source)
            for source, parsed in [
                ("yolo_crop", crop),
                ("full_image", full),
            ]
            for strength in parsed["strength_mentions"]
            if strength["assignment"] == "unassigned"
        ],

        "other_chemicals": {
            "yolo_crop": crop["other_chemicals"],
            "full_image": full["other_chemicals"],
        },

        "next_action": (
            "retake_close_focused_photo"
            if status == "retake_image"
            else "review_text_or_enter_manually"
            if status in (
                "no_known_ingredient",
                "catalog_not_found",
            )
            else "review_candidates"
        ),

        "message": (
            "Agreement is not verification. Catalog strengths "
            "are never substituted for unread image text."
        ),

        "reference_status": (
            "200 generic medicine-information drafts; "
            "not verified product identities."
        ),
    }


def ocr_lines(results, source, offset=(0, 0), scale=(1, 1)):
    return [
        {
            "text": text,
            "ocr_score": float(score),
            "source": source,
            "box": [
                [
                    float(x) / scale[0] + offset[0],
                    float(y) / scale[1] + offset[1],
                ]
                for x, y in box
            ],
        }
        for box, text, score in results
    ]


def run_hybrid(
    image,
    engine,
    detector,
    reference,
    detector_error=None,
):
    import numpy as np
    from PIL import Image

    start = time.perf_counter()

    # Read the full image independently of detector output.
    full_image = image.copy()
    full_image.thumbnail((1600, 1600))

    sx = full_image.width / image.width
    sy = full_image.height / image.height

    full = ocr_lines(
        engine.readtext(
            np.array(full_image),
            detail=1,
            paragraph=False,
            rotation_info=None,
            batch_size=8,
            workers=0,
            canvas_size=1600,
        ),
        "full_image",
        scale=(sx, sy),
    )

    full_seconds = time.perf_counter() - start

    crop_lines = []
    regions = []
    error = detector_error
    predicted_count = 0
    detector_ran = False

    crop_start = time.perf_counter()

    if detector is not None:
        try:
            result = detector.predict(
                image,
                imgsz=960,
                conf=0.25,
                max_det=40,
                verbose=False,
            )[0]

            detector_ran = True

            boxes = sorted(
                result.boxes,
                key=lambda box: float(box.conf[0]),
                reverse=True,
            )

            predicted_count = len(boxes)

            for box in boxes:
                coordinates = [
                    float(value)
                    for value in box.xyxy[0].tolist()
                ]

                x1, y1, x2, y2 = coordinates
                width = x2 - x1
                height = y2 - y1

                # Detector regions are proposals.
                # OCR text determines the extracted information.
                rect = (
                    max(0, int(x1 - width * 0.12)),
                    max(0, int(y1 - height * 0.2)),
                    min(image.width, int(x2 + width * 0.12) + 1),
                    min(image.height, int(y2 + height * 0.2) + 1),
                )

                if rect[2] <= rect[0] or rect[3] <= rect[1]:
                    continue

                def iou(first, second):
                    overlap = (
                        max(
                            0,
                            min(first[2], second[2])
                            - max(first[0], second[0]),
                        )
                        * max(
                            0,
                            min(first[3], second[3])
                            - max(first[1], second[1]),
                        )
                    )

                    first_area = (
                        (first[2] - first[0])
                        * (first[3] - first[1])
                    )

                    second_area = (
                        (second[2] - second[0])
                        * (second[3] - second[1])
                    )

                    return overlap / max(
                        1,
                        first_area + second_area - overlap,
                    )

                if any(
                    iou(rect, region["crop_box"]) > 0.85
                    for region in regions
                ):
                    continue

                if len(regions) >= 8:
                    break

                patch = image.crop(rect)

                factor = min(
                    2.0,
                    1200 / max(patch.size),
                )

                size = (
                    max(1, round(patch.width * factor)),
                    max(1, round(patch.height * factor)),
                )

                patch = patch.resize(
                    size,
                    Image.Resampling.LANCZOS,
                )

                scale = (
                    size[0] / (rect[2] - rect[0]),
                    size[1] / (rect[3] - rect[1]),
                )

                results = engine.readtext(
                    np.array(patch),
                    detail=1,
                    paragraph=False,
                    rotation_info=None,
                    batch_size=8,
                    workers=0,
                    canvas_size=1200,
                )

                crop_lines.extend(
                    ocr_lines(
                        results,
                        "yolo_crop",
                        offset=rect[:2],
                        scale=scale,
                    )
                )

                regions.append({
                    "crop_box": list(rect),
                    "detector_class": int(box.cls[0]),
                    "detector_score": float(box.conf[0]),
                })

        except Exception as exc:
            error = (
                f"{type(exc).__name__}: "
                "detector/crop branch failed; "
                "full-image evidence retained"
            )

    crop_parsed = reference.parse(crop_lines)
    full_parsed = reference.parse(full)

    output = reconcile(
        crop_parsed,
        full_parsed,
        reference,
        crop_lines,
        full,
    )

    output.update(
        yolo_used=detector_ran,
        crop_ocr_used=bool(regions),
        detector_error=error,
        detector_boxes_found=predicted_count,
        crops_processed=len(regions),
        crop_limit=8,
        crop_coverage="up_to_8_highest_score_unique_regions",
        regions=regions,

        ocr_text={
            "yolo_crop": "\n".join(
                item["text"] for item in crop_lines
            ),
            "full_image": "\n".join(
                item["text"] for item in full
            ),
        },

        ocr_lines={
            "yolo_crop": crop_lines,
            "full_image": full,
        },

        timing_seconds={
            "full_image_ocr": round(full_seconds, 3),
            "detector_crop_and_matching": round(
                time.perf_counter() - crop_start,
                3,
            ),
            "total": round(
                time.perf_counter() - start,
                3,
            ),
        },
    )

    return output