"""Browser checks for the dashboard running locally, against a clean browser."""
import os
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8501/'
out=Path(os.environ['DL_SCREENSHOTS']) if os.environ.get('DL_SCREENSHOTS') else None
if out:out.mkdir(exist_ok=True,parents=True)
sizes=[360,390,768,1024,1440,1920]
errors=[]
issues=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('DL_CHROME'))
    t=b.new_page(viewport={'width':1440,'height':940},reduced_motion='reduce',has_touch=True)
    t.set_default_timeout(9000)
    t.on('pageerror',lambda e:errors.append(str(e)[:280]))
    t.on('response',lambda r:errors.append((r.status,r.url[:100])) if r.status>=400 and '/app/static/' in r.url else None)
    t.goto(URL,wait_until='domcontentloaded')
    t.wait_for_selector('#dl main h1',timeout=20000)
    t.evaluate('document.fonts.ready')
    ids=t.locator('#dl nav button').evaluate_all("a=>a.map(n=>n.dataset.do.split(':')[1])")
    assert len(ids)==20,ids
    def nav(key):
        el=t.locator('nav [data-do="page:'+key+'"]')
        if t.viewport_size['width']<=1050:
            t.locator('header .mobile').tap()
            t.wait_for_selector('.panel-open')
        el.click()
        t.wait_for_selector('[data-page="'+key+'"] h1')
    def click(action):
        t.locator('[data-do="'+action+'"]').first.click()
    for width in sizes:
        height=850 if width<=390 else 980 if width<=768 else 950 if width<1920 else 1080
        t.set_viewport_size({'width':width,'height':height})
        for key in ids:
            nav(key)
            t.wait_for_timeout(65)
            diag=t.evaluate(r"""()=>{
             const root=document.querySelector('#dl'),main=root.querySelector('main')
             // Cropped composites and connectors purposely extend beyond their boxes.
             // Still check the text inside each stage and the full document width.
             const clipped=[...main.querySelectorAll('button,a,select,span,b,h1,h2,h3')].filter(n=>n.clientWidth>4&&n.scrollWidth>n.clientWidth+4&&!n.closest('.overflow,svg')&&!n.matches('.xp-crop,.dv-stage:has(.dv-arrow)')).slice(0,4)
             return {overflow:Math.max(document.documentElement.scrollWidth,main.scrollWidth,root.scrollWidth)>innerWidth+1,
              clipped:clipped.map(n=>[n.tagName,n.className,n.innerText.slice(0,30),n.scrollWidth,n.clientWidth]),
              invalid:/undefined|NaN|\bnull\b/.test(main.innerText),
              labels:[...main.querySelectorAll('button')].filter(x=>!(x.textContent.trim()||x.getAttribute('aria-label')||x.title||x.querySelector('img[alt]'))).length,
              dead:[...main.querySelectorAll('[data-do^="page:"]')].filter(x=>!root.querySelector('nav [data-do="'+x.dataset.do+'"]')).length}
             }""")
            if any(diag.values()):
                print('issue',width,key,diag,flush=True)
                issues.append((width,key,diag))
            if out and width in (390,1440) and key in ['home','pipeline','architecture','history','matrix','explorer','external','artifacts','comparison','curves','dataset']:
                t.wait_for_timeout(250)
                t.screenshot(path=out/f'{width}-{key}.png')
        print('menu',width,'px passed',flush=True)
    nav('home')
    for i in range(4):
        click('spot:'+str(i))
        assert t.locator('.art').get_attribute('data-spot')==str(i)
    t.locator('.collapse').click()
    assert t.locator('#surface.compact').count()
    t.locator('.expand').click()
    click('settings')
    for mode in ['light','dark','system','light']:
        click('theme:'+mode)
        assert t.locator('#dl').get_attribute('data-theme')==('light' if mode=='system' else mode)
    click('motion:off')
    assert t.locator('#dl').get_attribute('data-motion')=='off'
    t.keyboard.press('Escape')
    t.reload()
    t.wait_for_selector('#dl[data-theme=light][data-motion=off] h1')
    t.keyboard.press('/')
    t.fill('#query','qwerzzznothing')
    assert 'Tidak ada hasil' in t.inner_text('#hits')
    t.fill('#query','Melanoma')
    t.keyboard.press('Enter')
    t.wait_for_selector('.ev-matrix')
    click('search')
    t.fill('#query','B2')
    t.keyboard.press('Enter')
    assert t.locator('#model').input_value()=='B2'
    for key in ids:nav(key)
    nav('home')
    if out:t.screenshot(path=out/'1920-light.png')
    b.close()
print('Failures',issues,'Errors',errors)
assert not issues and not errors
