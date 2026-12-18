"""Check the public dashboard from a clean session, including Streamlit's iframe."""
from pathlib import Path
import os
import sys
from time import monotonic

from playwright.sync_api import Error, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = sys.argv[1] if len(sys.argv) > 1 else 'https://dermalens-umm.streamlit.app/'
OUT = os.getenv('DL_SCREENSHOTS')
if OUT:
    Path(OUT).mkdir(parents=True, exist_ok=True)


def screenshot(name):
    if OUT:
        page.screenshot(path=Path(OUT) / (name + '.png'))


def find_frame():
    limit = monotonic() + 100
    while monotonic() < limit:
        for frame in page.frames:
            try:
                if frame.locator('#dl[data-page="home"] main h1').count():
                    return frame
            except Error:
                continue  # The cloud wrapper may replace the frame on first load.
        page.wait_for_timeout(1000)
    screenshot('waiting')
    raise TimeoutError('The published dashboard was not ready within 100 seconds.')


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('DL_CHROME'))
    page = browser.new_page(viewport={'width': 1440, 'height': 950})
    page.set_default_timeout(15000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)[:150]))
    page.on('response', lambda r: errors.append((r.status, r.url.split('?')[0]))
            if r.status >= 400 and '/app/static/' in r.url else None)
    page.goto(URL, wait_until='domcontentloaded', timeout=60000)
    app = find_frame()
    app.evaluate('document.fonts.ready')
    page.wait_for_timeout(1200)
    assert '81,44%' in app.locator('#dl main').inner_text()
    assert 'DermaLens 2.0' in app.locator('#dl footer').inner_text()
    screenshot('desktop')
    pages = app.locator('#dl nav button').evaluate_all("a=>a.map(n=>n.dataset.do.split(':')[1])")
    assert len(pages) == 20
    print('DermaLens 2.0, 20 pages, A2 OK', flush=True)
    for key in pages:
        app.locator('#dl nav [data-do="page:' + key + '"]').click()
        app.locator('#dl[data-page="' + key + '"] main h1').wait_for()
        if key == 'matrix':
            assert app.locator('.ev-matrix button').count() == 100
        if key == 'external':
            image = app.locator('#dl main img[src*="_thumb.png"]').first
            image.scroll_into_view_if_needed()
            assert image.evaluate('async n=>{await n.decode();return n.naturalWidth}') == 224
        if key == 'explorer':
            for index in [0, 1]:
                app.locator('select[data-xp-field=panel]').select_option(index=index)
                image = app.locator('.xp-crop img').first
                assert image.evaluate('async n=>{await n.decode();return n.naturalWidth}') == 1820
                app.locator('[data-xp-preview="1"]').first.click()
                slider = app.locator('dialog [data-xp-cut]')
                slider.press('End')
                assert slider.input_value() == '100'
                page.keyboard.press('Escape')
                app.locator('dialog').wait_for(state='hidden')
            print('Gallery, XAI composites and slider OK', flush=True)
        if key == 'artifacts':
            link = app.locator('main a[href$="DermaLens.pdf"]').first
            with page.expect_download() as transfer:
                link.click()
            assert Path(transfer.value.path()).read_bytes() == (ROOT / 'static/DermaLens.pdf').read_bytes()
            print('PDF identical to reviewed file', flush=True)
    app.locator('#dl nav [data-do="page:home"]').click()
    page.set_viewport_size({'width': 390, 'height': 850})
    page.wait_for_timeout(800)
    screenshot('mobile')
    app.locator('#dl header .mobile').click()
    app.locator('#dl nav [data-do="page:pipeline"]').click()
    app.locator('#dl[data-page="pipeline"] main h1').wait_for()
    assert app.evaluate("document.querySelector('#dl').scrollWidth<=innerWidth+1")
    print('Mobile navigation OK. Errors', errors)
    browser.close()
    assert not errors, errors
