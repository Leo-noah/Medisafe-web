"""One bounded OCR retry near a visible ingredient; no inferred strengths."""
from PIL import Image, ImageOps, ImageFilter


def prepare_crop(image, lines, parsed, original=None):
    evidence=[e for item in parsed['ingredients'] for e in item['evidence']
              if not item['observed_strengths'] and lines[e['line_index']].get('box')]
    if not evidence:return None
    best=max(evidence,key=lambda e:e.get('ocr_score') or 0)
    box=lines[best['line_index']]['box']
    left=min(p[0] for p in box);right=max(p[0] for p in box)
    top=min(p[1] for p in box);bottom=max(p[1] for p in box)
    width=max(1,right-left);height=max(1,bottom-top)
    # Retry only small text. Large lettering is unlikely to benefit from zoom.
    if height>65:return None
    rect=(max(0,int(left-width*.4)), max(0,int(top-height*.5)),
          min(image.width,int(right+width*.5)),min(image.height,int(bottom+height*4)))
    # Recover detail from the original upload before zooming, when the baseline
    # scan used a downscaled image. Returned coordinates still use baseline size.
    original=original if original is not None else image
    sx=original.width/image.width;sy=original.height/image.height
    native_rect=(round(rect[0]*sx),round(rect[1]*sy),
                 round(rect[2]*sx),round(rect[3]*sy))
    crop=original.crop(native_rect)
    zoom=min(3.0,1400/max(crop.size))
    size=(max(1,round(crop.width*zoom)),max(1,round(crop.height*zoom)))
    if size[0]<=rect[2]-rect[0] and size[1]<=rect[3]-rect[1]:return None
    crop=crop.resize(size,Image.Resampling.LANCZOS)
    crop=ImageOps.autocontrast(ImageOps.grayscale(crop),cutoff=1)
    crop=crop.filter(ImageFilter.UnsharpMask(radius=1,percent=110,threshold=3))
    return crop,rect,(size[0]/(rect[2]-rect[0]),size[1]/(rect[3]-rect[1]))


def map_results(results,rect,scale):
    # Return boxes in the original resized image's coordinate system.
    return [([[float(x)/scale[0]+rect[0],float(y)/scale[1]+rect[1]] for x,y in box],
             text,float(score)) for box,text,score in results]
