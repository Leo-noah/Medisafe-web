import unittest
from catalog import load_catalog, match_text

class MatchingTests(unittest.TestCase):
    def test_unknown_text_not_forced_to_catalog(self):
        self.assertEqual(match_text('UNKNOWN-ZXQ-93841', load_catalog()), [])

    def test_strength_alternatives_not_silently_merged(self):
        data = [{'brand_name': 'ExampleBrand', 'ingredient': 'ExampleIngredient',
                 'strength': s, 'source_images': [], 'reference_verified': False}
                for s in ['10 mg', '20 mg']]
        result = match_text('ExampleBrand', data)
        self.assertEqual({r['strength'] for r in result}, {'10 mg','20 mg'})
        self.assertTrue(all(r['needs_confirmation'] and not r['strength_confirmed'] for r in result))

    def test_combination_not_matched_by_one_component(self):
        data = [{'brand_name': None, 'ingredient': 'Paracetamol + Chlorpheniramine',
                 'strength': None, 'source_images': [], 'reference_verified': False}]
        self.assertEqual(match_text('Paracetamol', data), [])

    def test_brand_from_context_can_retrieve_mixagrip(self):
        result = match_text('MIXAGRIP contains 3 components', load_catalog())
        self.assertTrue(any(r['brand_name'] == 'MIXAGRIP' for r in result))

    def test_recognized_combination_brand_excludes_single_ingredient_products(self):
        text = ('MIXAGRIP contains 3 components. Paracetamdl 500 mg '
                'Phenyipropanolamine HCI Chloppheniramine Maleate 2mg')
        result = match_text(text, load_catalog())
        self.assertTrue(result)
        self.assertTrue(all(r['brand_name'] == 'MIXAGRIP' for r in result))

    def test_exact_brand_keeps_strength_variants(self):
        data = [{'brand_name': 'ExampleBrand', 'ingredient': 'Paracetamol',
                 'strength': s, 'source_images': [], 'reference_verified': False}
                for s in ['10 mg', '20 mg']]
        result = match_text('ExampleBrand Paracetamol', data)
        self.assertEqual({r['strength'] for r in result}, {'10 mg', '20 mg'})

    def test_albendazole_400mg_ranked_above_other_strengths(self):
        result = match_text('ALBENDAZOLE TABLETS IP 400 mg CADILA', load_catalog())
        self.assertEqual(result[0]['strength'], '400 mg')
        self.assertTrue(result[0]['strength_text_match'])
        self.assertFalse(result[0]['strength_confirmed'])

    def test_concentration_not_treated_as_plain_tablet_strength(self):
        data = [{'brand_name': None, 'ingredient': 'Albendazole',
                 'strength': s, 'source_images': [], 'reference_verified': False}
                for s in ['200 mg', '200 mg/5 ml']]
        result = match_text('Albendazole 200 mg/5 ml', data)
        self.assertEqual(result[0]['strength'], '200 mg/5 ml')
        self.assertFalse(next(r for r in result if r['strength']=='200 mg')['strength_text_match'])

if __name__ == '__main__':
    unittest.main()
