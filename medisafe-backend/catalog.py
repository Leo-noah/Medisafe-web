"""Candidate retrieval only; scores are text similarity, not medical confidence."""
import json
import re
from pathlib import Path
from difflib import SequenceMatcher
from collections import Counter
from decimal import Decimal

def strength_tokens(text):
    """Observed text only; preserve concentration denominators and units."""
    pattern = r'(?<![\w.])(\d+(?:\.\d+)?)\s*(mcg|mg|g|%)(?![a-z])(?:\s*(?:/|per)\s*(\d+(?:\.\d+)?)?\s*(ml|g)\b)?'
    return Counter((str(Decimal(amount).normalize()), unit.lower(),
        str(Decimal(volume or '1').normalize()) if denominator else None,
        denominator.lower() or None)
        for amount,unit,volume,denominator in re.findall(pattern, text or '', flags=re.I))

def normalize(text):
    return re.sub(r'[^a-z0-9]+', ' ', (text or '').lower()).strip()

def load_catalog(path=None):
    path = path or Path(__file__).parent / 'data' / 'labels.json'
    rows = json.loads(Path(path).read_text(encoding='utf-8'))
    products = {}
    excluded = {'images (93).jpg', 'images (97).jpg', 'images (75).jpg', 'images (47).jpg'}
    for row in rows:
        # Exclude identified mock/multiple-product images and flagged unusual labels.
        if row['image'] in excluded or not (row['brand_name'] or row['ingredient']):
            continue
        key = tuple(normalize(row[k]) for k in ('brand_name', 'ingredient', 'strength'))
        if key not in products:
            products[key] = {k: row[k] for k in ('brand_name', 'ingredient', 'strength')}
            products[key].update(source_images=[], reference_verified=False)
        products[key]['source_images'].append(row['image'])
    return list(products.values())

def phrase_score(text, term):
    text, term = normalize(text), normalize(term)
    if len(term) < 4:
        return 0.0
    if re.search(r'\b' + re.escape(term) + r'\b', text):
        return 1.0
    words = text.split()
    count = len(term.split())
    best = 0.0
    matcher = SequenceMatcher(None, '', term)
    for n in range(max(1, count-1), count+2):
        for i in range(len(words)-n+1):
            matcher.set_seq1(' '.join(words[i:i+n]))
            # Both are upper bounds: pruning cannot lower the exact max score.
            if matcher.real_quick_ratio() <= best or matcher.quick_ratio() <= best:
                continue
            best = max(best, matcher.ratio())
    return best

def match_text(text, catalog, limit=5):
    normalized = normalize(text)
    if not normalized:
        return []
    # Cheap exact-brand retrieval before costly fuzzy searches across the entire
    # catalog. All strength variants of each detected brand stay available.
    exact_brands = {normalize(p['brand_name']) for p in catalog
        if len(normalize(p['brand_name'])) >= 4 and
        re.search(r'\b' + re.escape(normalize(p['brand_name'])) + r'\b', normalized)}
    if exact_brands:
        catalog = [p for p in catalog if normalize(p['brand_name']) in exact_brands]
    candidates = []
    scores = {}
    def score(term):
        if term not in scores:
            scores[term] = phrase_score(text, term)
        return scores[term]
    observed_strengths = strength_tokens(text)
    for product in catalog:
        brand = score(product['brand_name'])
        ingredients = [s.strip() for s in (product['ingredient'] or '').split('+') if s.strip()]
        ingredient_scores = [score(term) for term in ingredients]
        ingredient = min(ingredient_scores, default=0.0)
        if brand < 0.86 and ingredient < 0.90:
            continue
        # Preserve alternative strengths; neither this score nor OCR confirms strength.
        rank = max(brand, ingredient) + 0.1 * min(brand, ingredient)
        expected_strengths = strength_tokens(product['strength'])
        strength_match = bool(expected_strengths) and all(
            observed_strengths[token] >= count for token,count in expected_strengths.items())
        # Text agreement improves ordering only. It is not composition validation.
        if strength_match:
            rank += 0.2
        candidates.append({**product, 'text_similarity': round(max(brand, ingredient), 3),
            'matched_by': 'brand' if brand >= ingredient else 'ingredient',
            'strength_text_match': strength_match,
            'strength_confirmed': False, 'needs_confirmation': True,
            '_rank': rank, '_brand_score': brand})
    # A very strong brand mention identifies the retrieval scope. Do not present
    # single-component products as alternatives for a recognized combination brand.
    # Keep multiple matching brands and all their strength variants for review.
    if any(item['_brand_score'] >= 0.95 for item in candidates):
        candidates = [item for item in candidates if item['_brand_score'] >= 0.95]
    candidates.sort(key=lambda x: (-x['_rank'], x['brand_name'] or '', x['strength'] or ''))
    for item in candidates:
        item.pop('_rank')
        item.pop('_brand_score')
    return candidates[:limit]
