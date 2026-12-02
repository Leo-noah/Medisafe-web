import json
import unittest
from pathlib import Path
from types import SimpleNamespace
from PIL import Image
import numpy as np
from hybrid import Reference, reconcile, run_hybrid, strength_key
from catalog import load_catalog


class HybridTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        data=json.loads((Path(__file__).parent/'data/myanmar-200-general-information.json').read_text(encoding='utf-8-sig'))
        cls.ref=Reference(data,load_catalog())

    def merge(self,crop,full):
        def lines(text):
            return [{'text':s,'ocr_score':.95,'box':None} for s in text.splitlines() if s]
        c,f=lines(crop),lines(full)
        return reconcile(self.ref.parse(c),self.ref.parse(f),self.ref,c,f)

    def test_agreement_deduplicates_without_verification(self):
        r=self.merge('Ibuprofen 400 mg','IBUPROFEN 400mg')
        self.assertEqual(len(r['candidates']),1)
        c=r['candidates'][0]
        self.assertEqual(c['agreement'],'ingredient_and_strength')
        self.assertEqual(strength_key(c['strength']),strength_key('400 mg'))
        self.assertFalse(c['verified']);self.assertFalse(r['confirmed'])

    def test_conflicting_strength_is_never_chosen(self):
        r=self.merge('Ibuprofen 400 mg','Ibuprofen 600 mg')
        self.assertEqual(r['status'],'needs_review')
        self.assertIsNone(r['candidates'][0]['strength'])
        self.assertEqual(len(r['candidates'][0]['strength_candidates']),2)

    def test_one_source_evidence_is_preserved(self):
        r=self.merge('','Ibuprofen 400 mg')
        self.assertEqual(r['candidates'][0]['agreement'],'single_source')

    def test_catalog_does_not_invent_strength(self):
        r=self.merge('Paracetamol','Paracetamol')
        self.assertIsNone(r['candidates'][0]['strength'])
        self.assertTrue(r['candidates'][0]['catalog_matches'])

    def test_alias_agreement_keeps_original_evidence(self):
        r=self.merge('Acetaminophen 500 mg','Paracetamol 500 mg')
        self.assertEqual(len(r['candidates']),1)
        self.assertEqual(r['candidates'][0]['ingredient'],'Paracetamol')
        self.assertEqual(r['candidates'][0]['agreement'],'ingredient_and_strength')

    def test_empty_returns_retake(self):
        self.assertEqual(self.merge('','')['status'],'retake_image')

    def test_readable_unknown_is_not_called_blurry(self):
        r=self.merge('','ZYXUNKNOWN PRODUCT')
        self.assertEqual(r['status'],'no_known_ingredient')
        self.assertNotEqual(r['next_action'],'retake_close_focused_photo')

    def test_ingredient_disagreement_is_explicit(self):
        r=self.merge('Ibuprofen 400 mg','Paracetamol 500 mg')
        self.assertTrue(r['ingredient_disagreement'])
        self.assertEqual(r['status'],'needs_review')
        self.assertEqual(len(r['candidates']),2)

    def test_combo_amount_stays_unassigned(self):
        r=self.merge('','Amoxicillin & Potassium Clavulanate\n625 mg')
        self.assertTrue(r['unassigned_strengths'])
        self.assertTrue(all(c['strength'] is None for c in r['candidates']))

    def test_conflict_inside_one_branch_is_preserved(self):
        r=self.merge('','Ibuprofen 400 mg\nIbuprofen 600 mg')
        self.assertEqual(r['candidates'][0]['status'],'strength_conflict')

    def test_strength_normalization_keeps_concentrations_distinct(self):
        self.assertEqual(strength_key('400.0 mg'),strength_key('400mg'))
        self.assertNotEqual(strength_key('400 mg/5 mL'),strength_key('400 mg'))

    def test_pipeline_runs_full_and_crop_separately(self):
        class Engine:
            calls=0
            def readtext(self,*a,**kw):
                self.calls+=1
                return [([[1,1],[100,1],[100,15],[1,15]],'Ibuprofen 400 mg',.95)]
        class Detector:
            def predict(self,*a,**kw):
                box=SimpleNamespace(conf=[.8],cls=[0],xyxy=np.array([[0,0,110,20]]))
                return [SimpleNamespace(boxes=[box])]
        engine=Engine()
        r=run_hybrid(Image.new('RGB',(200,100)),engine,Detector(),self.ref)
        self.assertEqual(engine.calls,2)
        self.assertTrue(r['yolo_used'])
        self.assertEqual(r['candidates'][0]['agreement'],'ingredient_and_strength')
        self.assertLessEqual(max(p[0] for p in r['ocr_lines']['yolo_crop'][0]['box']),200)

    def test_detector_failure_retains_full_evidence(self):
        class Engine:
            def readtext(self,*a,**kw):
                return [([[0,0],[100,0],[100,15],[0,15]],'Ibuprofen 400 mg',.95)]
        class Broken:
            def predict(self,*a,**kw):raise RuntimeError('failed')
        r=run_hybrid(Image.new('RGB',(200,100)),Engine(),Broken(),self.ref)
        self.assertFalse(r['yolo_used'])
        self.assertTrue(r['detector_error'])
        self.assertEqual(r['candidates'][0]['agreement'],'single_source')

    def test_api_fallback_returns_explicit_model_error(self):
        import io
        from unittest.mock import patch
        from starlette.datastructures import UploadFile
        import app
        class Engine:
            def readtext(self,*a,**kw):
                return [([[0,0],[100,0],[100,15],[0,15]],'Ibuprofen 400 mg',.95)]
        endpoint=next(r.endpoint for r in app.app.routes if r.path=='/scan-hybrid')
        buffer=io.BytesIO();Image.new('RGB',(200,100)).save(buffer,format='PNG');buffer.seek(0)
        with patch('hybrid_api.Path.is_file',return_value=False),patch('app.load_reader',return_value=Engine()):
            # register() holds the original function, which reads app.reader.
            with patch.object(app,'reader',Engine()):
                r=endpoint(file=UploadFile(filename='medicine.png',file=buffer))
        self.assertEqual(r['reference_medicines'],200)
        self.assertFalse(r['yolo_used']);self.assertIn('model_missing',r['detector_error'])
        self.assertTrue(buffer.closed)
        self.assertFalse(app.ocr_lock.locked())

    def test_api_invalid_image_does_not_hold_scanner_lock(self):
        import io
        import app
        from fastapi import HTTPException
        from starlette.datastructures import UploadFile
        endpoint=next(r.endpoint for r in app.app.routes if r.path=='/scan-hybrid')
        buffer=io.BytesIO(b'not an image')
        with self.assertRaises(HTTPException) as raised:
            endpoint(file=UploadFile(filename='bad.png',file=buffer))
        self.assertEqual(raised.exception.status_code,400)
        self.assertTrue(buffer.closed)
        self.assertFalse(app.ocr_lock.locked())


if __name__=='__main__':unittest.main()
