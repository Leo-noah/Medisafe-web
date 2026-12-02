"""Text-grounded ingredient/chemical candidates. No brand-to-composition inference."""
import re
from difflib import SequenceMatcher
from catalog import normalize

CHEMICALS = ['Lactose', 'Titanium Dioxide', 'Sodium Chloride', 'Potassium Chloride',
    'Sodium Citrate', 'Anhydrous Glucose', 'Magnesium Stearate', 'Silicon Dioxide',
    'Sodium Benzoate', 'Ammonium Chloride', 'Glucose', 'Sucrose', 'Zinc Oxide']
DOSE = re.compile(r'(?<![\w.])\d+(?:\.\d+)?\s*(?:mcg|mg|g|IU|%)(?![a-z])(?:\s*(?:/|per)\s*\d*(?:\.\d+)?\s*(?:ml|g)\b)?', re.I)

def bounds(line):
    box=line.get('box')
    if not box:return None
    return (min(p[0] for p in box), min(p[1] for p in box),
            max(p[0] for p in box), max(p[1] for p in box))

def same_column(a,b):
    overlap=max(0,min(a[2],b[2])-max(a[0],b[0]))
    small=max(1,min(a[2]-a[0],b[2]-b[0]))
    width=max(1,a[2]-a[0],b[2]-b[0])
    return overlap/small>=0.7 and abs((a[0]+a[2]-b[0]-b[2])/2)<=width*0.3

def terms_from(catalog):
    terms = {}
    for product in catalog:
        for name in (product.get('ingredient') or '').split('+'):
            name = name.strip()
            # Exclude non-specific categories as chemical identities.
            if name and normalize(name) not in {'iron','ors','oral rehydration salts','herbal extracts','vitamin b complex'}:
                terms.setdefault(normalize(name), name)
    return terms

def match_span(text, name):
    words = normalize(text).split(); target = normalize(name)
    count = len(target.split()); best = (0.0, '')
    for n in {count, count+1}:
        for i in range(len(words)-n+1):
            phrase = ' '.join(words[i:i+n])
            score = SequenceMatcher(None, phrase, target).ratio()
            # Short names should not fuzzy-match arbitrary packaging text.
            if len(target) < 7 and phrase != target:
                continue
            if score > best[0]: best = (score, phrase)
    return best

def extract(text, catalog, lines=None):
    lines = lines or [{'text': s, 'box': None, 'ocr_score': None} for s in text.splitlines() if s.strip()]
    known = terms_from(catalog)
    extra = {normalize(x):x for x in CHEMICALS if normalize(x) not in known}
    strengths=[]
    for index,line in enumerate(lines):
        for found in DOSE.finditer(line['text']):
            strengths.append({'text':found.group().strip(), 'source_text':line['text'],
                'line_index':index, 'assignment':'unassigned',
                'note':'May describe product strength, concentration or other label context; review required.'})
    mentions=[]
    for index,line in enumerate(lines):
        raw=line['text']
        if len(normalize(raw))<4:continue
        found=[]
        for key,name in {**known,**extra}.items():
            score,span=match_span(raw,name)
            if score>=0.90:
                found.append({'name':name,'normalized':key,'score':score,'span':span,
                    'kind':'ingredient_reference_term' if key in known else 'other_chemical_term'})
        # The same OCR span must not produce a weaker alternative spelling.
        # Keep ties as ambiguous candidates rather than picking arbitrarily.
        found=[x for x in found if not any(x['span']==y['span']
            and y['score']>x['score'] for y in found)]
        # Prefer a complete visible salt/name to its shorter substring.
        found=[x for x in found if not any(x is not y and x['normalized'] in y['normalized']
            and x['span'] in y['span'] and y['score']>=x['score']-0.05 for y in found)]
        for item in found:
            mentions.append({'name':item['name'], 'kind':item['kind'],
                'source_text':raw,'matched_text':item['span'],'text_similarity':round(item['score'],3),
                'ocr_score':line.get('ocr_score'),'line_index':index,
                'observed_strength':None,'strength_evidence':None,
                'strength_pairing':None,'needs_confirmation':True,
                'role':'not_determined_from_text'})

    # Join a visible salt suffix directly below a known name, using geometry.
    # These are label words, never a salt inferred from the reference catalog.
    suffixes={'calcium','sodium','potassium','hydrochloride','hcl','maleate',
              'trihydrate','dihydrate','hydrate'}
    suffix_links={}
    for m in mentions:
        if m['kind']!='ingredient_reference_term':continue
        a=bounds(lines[m['line_index']])
        if not a:continue
        possible=[]
        for j,line in enumerate(lines):
            b=bounds(line)
            if normalize(line['text']) not in suffixes or not b:continue
            height=max(1,a[3]-a[1],b[3]-b[1])
            if same_column(a,b) and 0<=b[1]-a[3]<=height*0.8:
                possible.append(j)
        if len(possible)==1:suffix_links.setdefault(possible[0],[]).append(m)
    for j,items in suffix_links.items():
        if len(items)!=1:continue
        m=items[0];suffix=lines[j]['text'].strip()
        if normalize(suffix) not in normalize(m['name']).split():
            m['name']+=' '+suffix
            m['source_text']+='\n'+suffix
            m['matched_text']+=' '+normalize(suffix)
            m['continuation_line_index']=j
            scores=[s for s in (m['ocr_score'],lines[j].get('ocr_score')) if s is not None]
            if scores:m['ocr_score']=min(scores)

    def center(line):
        b=line.get('box')
        if not b:return None
        xs=[p[0] for p in b];ys=[p[1] for p in b]
        return ((min(xs)+max(xs))/2,(min(ys)+max(ys))/2,max(ys)-min(ys))
    for strength in strengths:
        idx=strength['line_index'];same=[m for m in mentions if m['line_index']==idx]
        # Pair only an unambiguous single chemical + single amount on that line.
        if len(same)==1 and sum(s['line_index']==idx for s in strengths)==1:
            m=same[0];m['observed_strength']=strength['text'];m['strength_evidence']=strength['source_text']
            m['strength_pairing']='same_line_candidate';strength['assignment']=m['name'];continue
        if same:continue
        pos=center(lines[idx])
        if not pos:continue  # Plain /match text has no coordinates; never use line order to guess.
        nearby=[]
        for m in mentions:
            p=center(lines[m['line_index']])
            if not p or m['observed_strength']:continue
            height=max(pos[2],p[2],1)
            dy=abs(pos[1]-p[1])/height
            if dy<=0.55:nearby.append((dy,m))
        nearby.sort(key=lambda x:x[0])
        if nearby and (len(nearby)==1 or nearby[1][0]-nearby[0][0]>=0.25):
            m=nearby[0][1];m['observed_strength']=strength['text'];m['strength_evidence']=strength['source_text']
            m['strength_pairing']='aligned_row_candidate';strength['assignment']=m['name']

    # A stacked front-label name/form/strength is common. Link only one name
    # above one amount in the same column, with no intervening prose or amount.
    form=re.compile(r'(?:(?:film coated|enteric coated|tablets?|capsules?|usp|ip|bp)\s*)+',re.I)
    for strength in strengths:
        if strength['assignment']!='unassigned':continue
        idx=strength['line_index'];b=bounds(lines[idx])
        if not b or normalize(lines[idx]['text'])!=normalize(strength['text']):continue
        possible=[]
        for m in mentions:
            if m['kind']!='ingredient_reference_term':continue
            anchor=m.get('continuation_line_index',m['line_index'])
            a=bounds(lines[anchor])
            if not a or not same_column(a,b):continue
            height=max(1,a[3]-a[1],b[3]-b[1])
            if not 0<=b[1]-a[3]<=height*3:continue
            blocked=False
            for j,line in enumerate(lines):
                c=bounds(line)
                if j in (anchor,idx) or not c:continue
                if a[3]<=((c[1]+c[3])/2)<=b[1] and same_column(b,c):
                    if not form.fullmatch(normalize(line['text'])):blocked=True;break
            if not blocked:possible.append(m)
        # Include already-paired candidates in ambiguity checks; do not silently
        # attach a second amount to a different, more distant ingredient.
        if len(possible)==1 and not possible[0]['observed_strength']:
            m=possible[0];m['observed_strength']=strength['text']
            m['strength_evidence']=strength['source_text']
            m['strength_pairing']='stacked_column_candidate'
            strength['assignment']=m['name']

    # Preserve all evidence; summarize repeated mentions without losing source text.
    groups={}
    for m in mentions:
        key=normalize(m['name'])
        groups.setdefault(key,{'name':m['name'],'kind':m['kind'],'observed_strengths':[],
            'evidence':[],'needs_confirmation':True,'role':'not_determined_from_text'})
        if m['observed_strength'] and m['observed_strength'] not in groups[key]['observed_strengths']:
            groups[key]['observed_strengths'].append(m['observed_strength'])
        groups[key]['evidence'].append(m)
    ingredients=[g for g in groups.values() if g['kind']=='ingredient_reference_term']
    chemicals=[g for g in groups.values() if g['kind']=='other_chemical_term']
    return {'ocr_text':text,'ingredients':ingredients,'other_chemicals':chemicals,
        'strength_mentions':strengths,'candidates':ingredients,
        'status':'needs_confirmation' if groups else 'no_ingredient_read',
        'message':'Review text-grounded chemical names and strength pairings. Catalog strengths are not filled in.',
        'reference_status':'Unverified image-derived name vocabulary; chemical roles not established.',
        'confirmed':False,'brand_used_for_matching':False,
        'extraction_complete':False,
        'limitations':['Only known vocabulary terms can be suggested. Unknown chemicals may be missed.',
            'Names may occur in warnings or descriptions; mention does not establish product composition.',
            'Pairings are candidates, not verified ingredient-strength assignments.']}
