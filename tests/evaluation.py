"""Regression tests for DermaLens. Start Streamlit in the repo first."""
from pathlib import Path
import json, csv, os, io, sys
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
D = json.loads((ROOT/'data.json').read_text('utf8')) | json.loads((ROOT/'research.json').read_text('utf8'))
URL = sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8501/'
def rows(k):
    return [r for r in D[k] if r.get('model')==model]
def click(k):
    t.locator('[data-do="'+k+'"]').first.click()
def nav(k):
    t.locator('nav [data-do="page:'+k+'"]').evaluate('node=>node.click()')
    t.wait_for_selector('[data-page="'+k+'"]')
def download(k):
    print('download',k,flush=True)
    # Space downloads to avoid Chromium's burst limit in automated sessions.
    t.wait_for_timeout(210)
    with t.expect_download() as info:
        click(k)
    raw=Path(info.value.path()).read_bytes()
    assert len(raw)>50, k
    if k.endswith('png'): assert raw.startswith(b'\x89PNG'),k
    if k.endswith('svg'): assert b'<svg' in raw and b'NaN' not in raw,k
    return raw
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('DL_CHROME'))
    t=b.new_page(viewport={'width':1440,'height':950},reduced_motion='reduce')
    t.set_default_timeout(9000)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)[:300]))
    t.goto(URL)
    t.wait_for_selector('#dl h1',timeout=20000)
    click('download')
    data=json.loads(download('json'))
    assert set(data)==set(D)
    for key in D:
        table=list(csv.DictReader(io.StringIO(download('csv:'+key).decode('utf-8-sig'))))
        assert len(table)==len(D[key])==len(data[key]),key
        for item,src,export in zip(table,D[key],data[key]):
            for col,val in src.items():
                assert export[col]==val,(key,col)
                if isinstance(val,(float,int)) and not isinstance(val,bool):
                    assert float(item[col])==val
                elif isinstance(val,str):assert val==item[col]
            if 'model' in src:assert item['model_name'].endswith('('+src['model']+')')
    click('close')
    print('JSON + 27 CSV verified',flush=True)
    for model in ['A1','A2','B1','B2']:
        nav('comparison')
        t.select_option('#model',model)
        assert len(list(csv.DictReader(io.StringIO(download('csv:all_metrics').decode('utf8')))))==4
        for metric in t.locator('#metricKey option').evaluate_all('els=>els.map(el=>el.value)'):
            t.select_option('#metricKey',metric)
            assert t.locator('.ev-pairs strong').count()==4
            assert 'NaN' not in t.inner_text('main')
        for f in ['svg','png']:download('chart:compareSVG:'+f)
        nav('classes')
        for metric in ['recall','precision','roc_auc_ovr','f1']:
            for order in ['class','worst','rank']:
                t.select_option('#classMetric',metric)
                t.select_option('#classOrder',order)
                actual=t.locator('.ev-class button>b').all_inner_texts()
                scores=rows('per_class')
                if order!='class':scores.sort(key=lambda r:r[metric],reverse=order=='rank')
                assert actual==[f"{r[metric]:.4f}".replace('.',',') for r in scores]
        click('class:5')
        assert t.locator('.ev-matrix button').count()==100
        click('unit:n')
        vals=list(map(int,t.locator('.ev-matrix button').all_inner_texts()))
        assert vals==[r['pred_'+str(i)] for r in rows('confusion_matrices') for i in range(10)]
        click('cell:5:4')
        assert t.locator('.ev-detail strong').inner_text().startswith(str(vals[54])+' /')
        click('unit:pct')
        assert t.locator('.ev-matrix button').nth(55).inner_text().endswith('%')
        click('matrixChart:zoom')
        assert t.locator('dialog svg rect').count()==100
        click('close')
        for f in ['png','svg']:download('matrixChart:'+f)
        nav('curves')
        for k in ['roc','pr','cal']:
            t.select_option('#curveKind',k)
            if k!='cal':
                for i in range(10):
                    t.select_option('#curveClass',str(i))
                    assert t.locator('#curveSVG polyline').count()==4
                    assert 'NaN' not in t.inner_html('#curveSVG')
            t.locator('#ev-point').press('End')
            assert 'NaN' not in t.locator('#ev-read').inner_text()
            click('expand:curveSVG')
            assert t.locator('dialog #evExpandedGraph').count()==1
            click('close')
            for f in ['svg','png']:download('chart:curveSVG:'+f)
        print(model,'OK',flush=True)
    assert not errors,errors
    b.close()
