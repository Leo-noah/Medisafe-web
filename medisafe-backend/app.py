import io
import logging
import threading
import warnings
import time
import os
from contextlib import asynccontextmanager
from typing import Literal
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, ImageOps, UnidentifiedImageError
from pydantic import BaseModel, Field
from catalog import load_catalog
from chemistry import extract
from small_text import prepare_crop, map_results

@asynccontextmanager
async def lifespan(app):
    # Move model loading out of the first user scan. Models remain in memory.
    import asyncio
    await asyncio.to_thread(load_reader)
    yield

app = FastAPI(title='MediSafe scanner prototype', version='0.5.0', lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500",
        "http://127.0.0.1:5173",
        "http://localhost:5173",
        "https://medisafe-web-six.vercel.app",
    ],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "ngrok-skip-browser-warning"],
)
catalog = load_catalog()
reader = None
device_name = None
model_load_seconds = None
ocr_lock = threading.Lock()
MAX_BYTES = 15 * 1024 * 1024
Image.MAX_IMAGE_PIXELS = 25_000_000

def load_reader():
    global reader, device_name, model_load_seconds
    if reader is None:
        import torch
        import easyocr
        start = time.perf_counter()
        gpu = torch.cuda.is_available()
        if not gpu:
            torch.set_num_threads(max(1, min(4, os.cpu_count() or 1)))
        device_name = 'cuda' if gpu else 'cpu'
        print('Preparing EasyOCR before accepting scans; first setup may download weights.', flush=True)
        reader = easyocr.Reader(['en'], gpu=gpu)
        model_load_seconds = round(time.perf_counter()-start, 3)
        print(f'OCR ready on {device_name}; load took {model_load_seconds}s', flush=True)
    return reader

class TextInput(BaseModel):
    text: str = Field(min_length=1, max_length=30000)

def response_for(text, lines=None):
    return extract(text, catalog, lines=lines)

@app.get('/health')
def health():
    return {'status': 'ok', 'version': '0.5.0', 'catalog_products': len(catalog),
        'ocr_ready': reader is not None, 'device': device_name,
        'model_load_seconds': model_load_seconds, 'default_scan_mode': 'fast'}

@app.get('/medicines')
def medicines(q: str = '', limit: int = 20):
    q = q.lower().strip()
    return [p for p in catalog if q in ' '.join(str(p[k] or '') for k in
        ('brand_name','ingredient','strength')).lower()][:max(1, min(limit, 100))]

@app.post('/match')
def match(payload: TextInput):
    """Test reference matching without installing/downloading OCR weights."""
    return response_for(payload.text)

@app.post('/scan')
def scan(file: UploadFile = File(...), mode: Literal['fast', 'thorough'] = 'fast',
         small_text_retry: bool = False):
    started = time.perf_counter()
    try:
        data = file.file.read(MAX_BYTES + 1)
    finally:
        file.file.close()
    if len(data) > MAX_BYTES:
        raise HTTPException(413, 'Image must be at most 15 MB.')
    try:
        with warnings.catch_warnings():
            warnings.simplefilter('error', Image.DecompressionBombWarning)
            with Image.open(io.BytesIO(data)) as source:
                original_image = ImageOps.exif_transpose(source).convert('RGB')
                image = original_image.copy()
                image.thumbnail((1600, 1600) if mode == 'fast' else (2400, 2400))
    except (UnidentifiedImageError, OSError, ValueError,
            Image.DecompressionBombWarning, Image.DecompressionBombError):
        raise HTTPException(400, 'Upload a valid JPG, PNG or other supported image under 25 megapixels.')
    prepared = time.perf_counter()
    # Avoid silently queuing a second long-running scan behind the first.
    if not ocr_lock.acquire(blocking=False):
        raise HTTPException(429, 'Scanner is busy. Wait for the current scan to finish.')
    try:
        import numpy as np
        engine = load_reader()
        ocr_started = time.perf_counter()
        options = dict(detail=1, paragraph=False,
            rotation_info=None if mode == 'fast' else [90, 180, 270],
            batch_size=8 if mode == 'fast' else 1, workers=0,
            canvas_size=1600 if mode == 'fast' else 2560)
        coverage = 'full_image'
        results = None
        # Fast early return requires observed ingredient + paired observed strength,
        # never merely a readable brand. Other modes read the full label.
        options['canvas_size'] = 1280 if mode == 'fast' else 2560
        if mode == 'fast':
            array = np.array(image)
            hs, fs = engine.detect(array, canvas_size=960)
            boxes = [('h', b, (b[1]-b[0])*(b[3]-b[2])) for b in hs[0]]
            boxes += [('f', b, (max(p[0] for p in b)-min(p[0] for p in b))*
                (max(p[1] for p in b)-min(p[1] for p in b))) for b in fs[0]]
            boxes.sort(key=lambda x:x[2], reverse=True)
            chosen=boxes[:4]
            if chosen:
                primary=engine.recognize(array,
                    horizontal_list=[b for kind,b,_ in chosen if kind=='h'],
                    free_list=[b for kind,b,_ in chosen if kind=='f'],
                    detail=1,paragraph=False,batch_size=4,rotation_info=None)
                preliminary=[{'text':t,'ocr_score':float(s),'box':b} for b,t,s in primary]
                parsed=response_for('\n'.join(x['text'] for x in preliminary),preliminary)
                if any(x['observed_strengths'] for x in parsed['ingredients']):
                    results=primary
                    coverage='prominent_ingredient_strength_only'
        if results is None:
            results = engine.readtext(np.array(image), **options)
        lines = [{'text': text, 'ocr_score': float(score),
            'box': [[float(x), float(y)] for x,y in box]} for box,text,score in results]
        retry_info={'attempted':False,'seconds':0.0}
        parsed=response_for('\n'.join(x['text'] for x in lines),lines)
        if small_text_retry and parsed['ingredients'] and not parsed['strength_mentions']:
            prepared_crop=prepare_crop(image,lines,parsed,original=original_image)
            if prepared_crop:
                crop,rect,scale=prepared_crop
                retry_started=time.perf_counter()
                retry_info.update(attempted=True,crop_box=list(rect),scale=list(scale))
                try:
                    retry=engine.readtext(np.array(crop),detail=1,paragraph=False,
                        rotation_info=None,batch_size=8,workers=0,canvas_size=1400,
                        min_size=5)
                    for box,text,score in map_results(retry,rect,scale):
                        lines.append({'text':text,'ocr_score':score,'box':box,
                                      'ocr_pass':'small_text_retry'})
                    retry_info['status']='completed'
                except Exception:
                    # Keep a usable baseline scan if optional enhancement fails.
                    logging.exception('Small-text retry failed; keeping baseline OCR')
                    retry_info['status']='failed'
                retry_info['seconds']=round(time.perf_counter()-retry_started,3)
        ocr_finished = time.perf_counter()
    except Exception:
        logging.exception('OCR initialization/inference failed')
        raise HTTPException(503, 'OCR could not run. Check the server terminal and internet connection on first use.')
    finally:
        ocr_lock.release()
    matching_started = time.perf_counter()
    output = response_for('\n'.join(line['text'] for line in lines), lines=lines)
    output.update(ocr_lines=lines, image_size=list(image.size),
        ocr_engine='EasyOCR pretrained English', yolo_used=False,
        scan_mode=mode, device=device_name, ocr_coverage=coverage,
        small_text_retry=retry_info,
        timing_seconds={
            'image_prepare': round(prepared-started, 3),
            'ocr': round(ocr_finished-ocr_started, 3),
            'matching': round(time.perf_counter()-matching_started, 3),
            'total': round(time.perf_counter()-started, 3)})
    return output


from hybrid_api import register
register(app, load_reader, ocr_lock, catalog)
