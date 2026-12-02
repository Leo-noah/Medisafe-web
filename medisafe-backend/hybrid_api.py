import io
import json
import os
import importlib.util
import warnings
from pathlib import Path
from fastapi import File, HTTPException, UploadFile
from PIL import Image, ImageOps, UnidentifiedImageError
from hybrid import Reference, run_hybrid


def register(app, load_reader, lock, old_catalog):
    base=Path(__file__).parent
    catalog_path=Path(os.environ.get('MEDISAFE_REFERENCE',str(base/'data/myanmar-200-general-information.json')))
    model_path=Path(os.environ.get('MEDISAFE_MODEL',str(base/'models/ingredient_strength_best.pt')))
    reference=None;detector=None;loaded_signature=None

    def get_reference():
        nonlocal reference
        if reference is None:
            reference=Reference(json.loads(catalog_path.read_text(encoding='utf-8-sig')),old_catalog)
        return reference

    def get_detector():
        nonlocal detector,loaded_signature
        if not model_path.is_file():return None,'model_missing: place the two-class checkpoint in models/ingredient_strength_best.pt'
        if importlib.util.find_spec('ultralytics') is None:return None,'dependency_missing: install requirements-hybrid.txt'
        signature=(str(model_path.resolve()),model_path.stat().st_mtime_ns)
        if detector is not None and signature==loaded_signature:return detector,None
        try:
            from ultralytics import YOLO
            candidate=YOLO(str(model_path))
            if candidate.names!={0:'ingredient',1:'strength'}:
                return None,'wrong_model_classes: expected 0 ingredient, 1 strength; old drug-name model rejected'
            detector=candidate;loaded_signature=signature
            return detector,None
        except Exception as e:
            return None,f'model_load_failed: {type(e).__name__}'

    @app.get('/hybrid-health')
    def hybrid_health():
        try:
            ref=get_reference();count=len(ref.rows);ref_error=None
        except Exception as e:
            count=0;ref_error=f'{type(e).__name__}: reference file unavailable or invalid'
        return {'version':'0.5.0','reference_medicines':count,'reference_error':ref_error,
            'model_path':str(model_path),'model_file_exists':model_path.is_file(),
            'ultralytics_installed':importlib.util.find_spec('ultralytics') is not None,
            'model_classes_validated':detector is not None,
            'fallback':'full-image OCR only when detector unavailable; explicitly reported'}

    @app.post('/scan-hybrid')
    def scan_hybrid(file: UploadFile=File(...)):
        try:
            data=file.file.read(15*1024*1024+1)
        finally:
            file.file.close()
        if len(data)>15*1024*1024:raise HTTPException(413,'Image must be at most 15 MB.')
        try:
            with warnings.catch_warnings():
                warnings.simplefilter('error',Image.DecompressionBombWarning)
                with Image.open(io.BytesIO(data)) as source:
                    if source.width*source.height>25_000_000:raise ValueError('Image too large')
                    image=ImageOps.exif_transpose(source).convert('RGB')
        except (UnidentifiedImageError,OSError,ValueError,Image.DecompressionBombWarning,Image.DecompressionBombError):
            raise HTTPException(400,'Upload a valid image under 25 megapixels.')
        if not lock.acquire(blocking=False):raise HTTPException(429,'Scanner is busy. Wait for the current scan.')
        try:
            try:ref=get_reference()
            except Exception:raise HTTPException(503,'Medicine reference JSON missing or invalid. Check /hybrid-health.')
            model,error=get_detector()
            result=run_hybrid(image,load_reader(),model,ref,error)
            result.update(version='0.5.0',image_size=list(image.size),reference_medicines=len(ref.rows),
                scan_mode='hybrid',ocr_engine='EasyOCR pretrained English')
            return result
        except HTTPException:raise
        except Exception:
            import logging
            logging.exception('Hybrid scan failed')
            raise HTTPException(503,'Hybrid OCR failed. Check the server terminal.')
        finally:lock.release()
