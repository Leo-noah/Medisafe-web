import unittest
from chemistry import extract
from catalog import load_catalog

class ChemistryTests(unittest.TestCase):
    def setUp(self):self.catalog=load_catalog()
    def test_brand_only_does_not_invent_ingredients_or_strength(self):
        r=extract('Flemex Mucolytic',self.catalog)
        self.assertEqual(r['ingredients'],[])
        self.assertEqual(r['strength_mentions'],[])
    def test_generic_strength_on_same_line(self):
        r=extract('ALBENDAZOLE TABLETS IP 400 mg',self.catalog)
        item=next(x for x in r['ingredients'] if x['name']=='Albendazole')
        self.assertEqual(item['observed_strengths'],['400 mg'])
    def test_missing_strength_not_filled_from_reference(self):
        r=extract('BISACODYL',self.catalog)
        self.assertTrue(r['ingredients'])
        self.assertTrue(all(not x['observed_strengths'] for x in r['ingredients']))
    def test_multiple_ingredients_and_amounts_are_not_guessed(self):
        r=extract('Paracetamol + Ibuprofen 500 mg + 200 mg',self.catalog)
        self.assertTrue(all(not x['observed_strengths'] for x in r['ingredients']))
    def test_plain_text_line_order_does_not_assign_doses(self):
        r=extract('Paracetamol\n500 mg',self.catalog)
        self.assertTrue(all(not x['observed_strengths'] for x in r['ingredients']))
    def test_aligned_boxes_pair_but_not_adjacent_row(self):
        def line(text,y,x=0):return {'text':text,'box':[[x,y],[x+100,y],[x+100,y+20],[x,y+20]],'ocr_score':.9}
        lines=[line('Paracetamol',0),line('500 mg',1,200),line('Ibuprofen',40)]
        r=extract('\n'.join(x['text'] for x in lines),self.catalog,lines)
        self.assertEqual(next(x for x in r['ingredients'] if x['name']=='Paracetamol')['observed_strengths'],['500 mg'])
        self.assertFalse(next(x for x in r['ingredients'] if x['name']=='Ibuprofen')['observed_strengths'])
    def test_excipient_role_not_inferred(self):
        r=extract('Lactose Titanium Dioxide',self.catalog)
        self.assertTrue(r['other_chemicals'])
        self.assertTrue(all(x['role']=='not_determined_from_text' for x in r['other_chemicals']))
    def test_no_substituted_brand_products(self):
        r=extract('Bisacodyl',self.catalog)
        self.assertTrue(all('brand_name' not in x for x in r['candidates']))
    def test_unknown_chemical_is_not_forced(self):
        self.assertEqual(extract('ZXQ-UNKNOWN-99882',self.catalog)['ingredients'],[])
    def test_supramox_exact_name_suppresses_weaker_spelling(self):
        r=extract('SUPRAMOX\nAMOXICILLIN AND\nFLUCLOXACILLIN CAPSULE',self.catalog)
        self.assertEqual({x['name'] for x in r['ingredients']},
                         {'Amoxicillin','Flucloxacillin'})
        self.assertEqual(r['strength_mentions'],[])
    def test_reverse_spelling_prefers_visible_name(self):
        r=extract('AMOXYCILLIN 250 mg',self.catalog)
        self.assertEqual([x['name'] for x in r['ingredients']],['Amoxycillin'])
        self.assertEqual(r['ingredients'][0]['observed_strengths'],['250 mg'])
    def stacked(self,changes=None):
        entries=[('Atorvastatin',199,277,361,313),('Calcium',223,315,335,353),
                 ('Tablets USP',201,353,361,391),('10 mg*',231,403,327,445),
                 ('Side label text',393,345,443,359),('500 Tablets',181,239,247,259)]
        if changes:entries=changes(entries)
        lines=[{'text':t,'box':[[x,y],[r,y],[r,b],[x,b]],'ocr_score':.95}
               for t,x,y,r,b in entries]
        return extract('\n'.join(x['text'] for x in lines),self.catalog,lines)
    def test_stacked_name_salt_form_and_strength(self):
        r=self.stacked()
        self.assertEqual([x['name'] for x in r['ingredients']],['Atorvastatin Calcium'])
        self.assertEqual(r['ingredients'][0]['observed_strengths'],['10 mg'])
        self.assertEqual(r['ingredients'][0]['evidence'][0]['strength_pairing'],'stacked_column_candidate')
        self.assertIn('Calcium',r['ingredients'][0]['evidence'][0]['source_text'])
    def test_separate_column_strength_is_unassigned(self):
        r=self.stacked(lambda e:[(t,400,y,480,b) if t=='10 mg*' else (t,x,y,r,b)
                                for t,x,y,r,b in e])
        self.assertFalse(r['ingredients'][0]['observed_strengths'])
    def test_intervening_ingredient_blocks_stacked_pair(self):
        r=self.stacked(lambda e:e+[('Ibuprofen',210,365,350,395)])
        self.assertFalse(r['ingredients'][0]['observed_strengths'])
    def test_intervening_instruction_blocks_pair(self):
        r=self.stacked(lambda e:[('Adults daily',x,y,r,b) if t=='Tablets USP' else (t,x,y,r,b)
                                for t,x,y,r,b in e])
        self.assertFalse(r['ingredients'][0]['observed_strengths'])
    def test_salt_in_separate_column_is_not_joined(self):
        r=self.stacked(lambda e:[(t,400,y,490,b) if t=='Calcium' else (t,x,y,r,b)
                                for t,x,y,r,b in e])
        self.assertEqual(r['ingredients'][0]['name'],'Atorvastatin')

if __name__=='__main__':unittest.main()
