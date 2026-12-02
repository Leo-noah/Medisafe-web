import unittest
from unittest.mock import patch
import io
from PIL import Image
from starlette.datastructures import UploadFile
from small_text import prepare_crop,map_results
import app


class SmallTextTests(unittest.TestCase):
    def test_crop_is_bounded_and_coordinates_round_trip(self):
        image=Image.new('RGB',(432,462),'white')
        lines=[{'text':'Ibuprofen','box':[[115,169],[256,169],[256,200],[115,200]]}]
        parsed={'ingredients':[{'observed_strengths':[],
                 'evidence':[{'line_index':0,'ocr_score':.9}]}]}
        crop,rect,scale=prepare_crop(image,lines,parsed)
        self.assertLessEqual(max(crop.size),1400)
        self.assertTrue(0<=rect[0]<rect[2]<=image.width)
        self.assertTrue(0<=rect[1]<rect[3]<=image.height)
        original=lines[0]['box']
        scaled=[[(x-rect[0])*scale[0],(y-rect[1])*scale[1]] for x,y in original]
        restored=map_results([(scaled,'Ibuprofen',.9)],rect,scale)[0][0]
        for a,b in zip(original,restored):
            self.assertAlmostEqual(a[0],b[0]);self.assertAlmostEqual(a[1],b[1])

    def test_no_ingredient_skips_crop(self):
        self.assertIsNone(prepare_crop(Image.new('RGB',(400,400)),[],{'ingredients':[]}))

    def test_retry_recovers_native_upload_pixels(self):
        baseline=Image.new('RGB',(400,400),'white')
        original=Image.new('RGB',(1600,1600),'white')
        original.paste('black',(400,400,600,440))
        lines=[{'text':'Ibuprofen','box':[[100,100],[200,100],[200,120],[100,120]]}]
        parsed={'ingredients':[{'observed_strengths':[],
                 'evidence':[{'line_index':0,'ocr_score':.9}]}]}
        crop,rect,scale=prepare_crop(baseline,lines,parsed,original)
        self.assertEqual(crop.getextrema()[0],0)
        self.assertLessEqual(max(crop.size),1400)

    def fake_scan(self,retry,fail=False):
        class Engine:
            calls=0
            def detect(self,*a,**kw):return [[]],[[]]
            def readtext(self,*a,**kw):
                self.calls+=1
                if self.calls==2 and fail:raise RuntimeError('retry unavailable')
                if self.calls==2:return [([[0,0],[60,0],[60,30],[0,30]],'400 mg',.8)]
                return [([[80,80],[200,80],[200,100],[80,100]],'Ibuprofen',.95)]
        engine=Engine();buffer=io.BytesIO()
        Image.new('RGB',(400,400),'white').save(buffer,format='PNG');buffer.seek(0)
        with patch.object(app,'load_reader',return_value=engine):
            result=app.scan(UploadFile(filename='test.png',file=buffer),mode='fast',small_text_retry=retry)
        return result,engine.calls

    def test_retry_can_be_disabled(self):
        result,calls=self.fake_scan(False)
        self.assertEqual(calls,1)
        self.assertFalse(result['small_text_retry']['attempted'])

    def test_retry_runs_once_and_is_reported(self):
        result,calls=self.fake_scan(True)
        self.assertEqual(calls,2)
        self.assertEqual(result['small_text_retry']['status'],'completed')
        self.assertTrue(any(x.get('ocr_pass')=='small_text_retry' for x in result['ocr_lines']))

    def test_retry_failure_preserves_initial_result(self):
        with self.assertLogs(level='ERROR'):
            result,calls=self.fake_scan(True,fail=True)
        self.assertEqual(calls,2)
        self.assertEqual(result['small_text_retry']['status'],'failed')
        self.assertEqual(result['ingredients'][0]['name'],'Ibuprofen')


if __name__=='__main__':unittest.main()
