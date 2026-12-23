"""Döner Mode integration: isolated Brave/Chromium profile; local synthetic products only.
Set DONER_BROWSER_PATH to override the default browser executable.
Set DONER_CAPTURE_ASSETS=1 to save a combined before/after image.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import HTTPServer, BaseHTTPRequestHandler
from threading import Thread
from tempfile import TemporaryDirectory
import os

root=Path(__file__).resolve().parents[1]
src=root/'chromium'
fixture=(root/'tests/fixtures/mode.html').read_bytes()
capture=os.environ.get('DONER_CAPTURE_ASSETS')=='1'
class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200)
        self.send_header('Content-Type','text/html; charset=utf-8')
        self.end_headers(); self.wfile.write(fixture)
    def log_message(self,*a):pass
server=HTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
browser=os.environ.get('DONER_BROWSER_PATH',r'C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe')
try:
    with sync_playwright() as p, TemporaryDirectory(prefix='dm-mode-',ignore_cleanup_errors=True) as profile:
        ctx=p.chromium.launch_persistent_context(profile,executable_path=browser,headless=True,args=['--disable-extensions-except='+str(src),'--load-extension='+str(src)],ignore_default_args=['--disable-extensions'],viewport={'width':1040,'height':610})
        try:
            worker=ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event('serviceworker',timeout=12000)
            base=worker.url.rsplit('/',1)[0]
            worker.evaluate("chrome.storage.local.set({autoRates:false,selected:['chicken','beef'],lang:'tr',enabled:true,siteProfiles:{}})")
            page=ctx.new_page();page.goto(f'http://127.0.0.1:{server.server_port}/')
            errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            page.wait_for_selector('[data-price="12.500 TL"]',state='attached',timeout=12000)
            initial=page.evaluate("()=>({time:performance.timeOrigin,text:document.querySelector('#price').textContent,style:document.querySelector('#price').getAttribute('style'),rect:document.querySelector('#price').getBoundingClientRect().toJSON(),next:document.querySelector('#after-price').getBoundingClientRect().toJSON(),fill:getComputedStyle(document.querySelector('#price')).webkitTextFillColor})")
            assert not page.locator('[data-doner-metre-replaced]').count()
            assert not worker.evaluate("chrome.storage.local.get('donerMode')").get('donerMode',False)
            page.wait_for_function("""()=>{const el=document.querySelector('#price'),tag=document.querySelector('[data-price="12.500 TL"]');return getComputedStyle(tag).visibility==='visible'&&tag.getBoundingClientRect().top>=el.getBoundingClientRect().bottom-1}""",timeout=12000)
            print("Default normal mode original amount + conversion STRICTLY BELOW PASS",flush=True)
            if capture:page.screenshot(path=str(Path(profile)/'before.png'))

            popup=ctx.new_page();popup.goto(base+'/popup.html')
            under=popup.locator('#dm-display-mode-under')
            hover=popup.locator('#dm-display-mode-hover')
            replace=popup.locator('#dm-display-mode-replace')
            under.wait_for();assert under.is_checked()
            if capture:
                popup.locator('#dm-doner-mode').screenshot(path=str(root/'assets/display-modes.png'))
            hover.check();page.bring_to_front()
            page.wait_for_function("()=>[...document.querySelectorAll('[data-doner-metre]')].every(e=>getComputedStyle(e).visibility==='hidden')")
            assert page.locator('[data-doner-metre-replaced]').count()==0
            page.locator('#price').hover()
            page.wait_for_function("()=>{const e=document.querySelector('[data-doner-metre-hover]');return e&&getComputedStyle(e).visibility==='visible'}")
            page.mouse.move(0,0)
            page.wait_for_function("getComputedStyle(document.querySelector('[data-doner-metre-hover]')).visibility==='hidden'")
            print("Separate hover-only global mode, no persistent badges PASS",flush=True)
            popup.bring_to_front();replace.check()
            page.bring_to_front()
            page.wait_for_function("document.querySelector('#price').getAttribute('data-doner-metre-replaced')==='1'",timeout=12000)
            page.wait_for_function("getComputedStyle(document.querySelector('#price')).webkitTextFillColor==='rgba(0, 0, 0, 0)'")
            assert page.evaluate("document.querySelector('#price').textContent")==initial['text']
            assert page.evaluate("document.querySelector('#price').getAttribute('style')")==initial['style']
            assert page.evaluate("document.querySelector('#price').getBoundingClientRect().toJSON()")==initial['rect']
            assert page.evaluate("document.querySelector('#after-price').getBoundingClientRect().toJSON()")==initial['next']
            assert page.evaluate("performance.timeOrigin")==initial['time']
            for selector in ('#checkout-price','#balance-price','#buy','#tiny','#multi'):
                assert page.locator(selector).get_attribute('data-doner-metre-replaced') is None,selector
                assert page.locator(selector).evaluate("e=>getComputedStyle(e).webkitTextFillColor")!='rgba(0, 0, 0, 0)',selector
            assert page.locator('[data-doner-metre-replacement]').evaluate_all("els=>els.some(e=>getComputedStyle(e).visibility==='visible'&&e.shadowRoot.querySelector('.row').textContent.trim().length>0)")
            print("Opt-in replacement, no reload/layout or text/style change, checkout safeguards PASS",flush=True)
            if capture:page.screenshot(path=str(Path(profile)/'after.png'))
            page.locator('#price').hover()
            page.wait_for_function("()=>{const e=document.querySelector('[data-doner-metre-hover]');return e&&getComputedStyle(e).visibility==='visible'&&e.shadowRoot.textContent.includes('Gerçek fiyat: 12.500 TL')}")
            print("Hover reveals original amount PASS",flush=True)
            page.mouse.move(0,0)

            page.locator('#price').evaluate("e=>e.textContent='18.500 TL'")
            page.wait_for_function("()=>{const e=document.querySelector('#price');return e.textContent==='18.500 TL'&&e.getAttribute('data-doner-metre-replaced')==='1'&&[...document.querySelectorAll('[data-doner-metre-replacement]')].some(r=>getComputedStyle(r).visibility==='visible'&&r.shadowRoot.querySelector('.row')?.textContent.includes('92,5'))}")
            page.locator('#price').evaluate("e=>e.textContent='Tükendi'")
            page.wait_for_function("!document.querySelector('#price').hasAttribute('data-doner-metre-replaced')")
            assert page.locator('#price').evaluate("e=>getComputedStyle(e).webkitTextFillColor")==initial['fill']
            page.locator('#price').evaluate("e=>e.textContent='12.500 TL'")
            page.wait_for_function("document.querySelector('#price').hasAttribute('data-doner-metre-replaced')")
            print("Dynamic price update and stale/blank prevention PASS",flush=True)

            worker.evaluate("chrome.storage.local.set({siteProfiles:{'127.0.0.1':{enabled:true,mode:'hover',size:'normal'}}})")
            page.wait_for_function("!document.querySelector('#price').hasAttribute('data-doner-metre-replaced')")
            assert page.locator('#price').evaluate("e=>getComputedStyle(e).webkitTextFillColor")==initial['fill']
            worker.evaluate("chrome.storage.local.set({siteProfiles:{}})")
            page.wait_for_function("document.querySelector('#price').hasAttribute('data-doner-metre-replaced')")
            worker.evaluate("chrome.storage.local.set({siteProfiles:{'127.0.0.1':{enabled:false,mode:'auto',size:'normal'}}})")
            page.wait_for_function("!document.querySelector('#price').hasAttribute('data-doner-metre-replaced')")
            worker.evaluate("chrome.storage.local.set({siteProfiles:{}})")
            page.wait_for_function("document.querySelector('#price').hasAttribute('data-doner-metre-replaced')")
            worker.evaluate("chrome.storage.local.set({enabled:false})")
            page.wait_for_function("!document.querySelector('#price').hasAttribute('data-doner-metre-replaced')")
            worker.evaluate("chrome.storage.local.set({enabled:true})")
            page.wait_for_function("document.querySelector('#price').hasAttribute('data-doner-metre-replaced')")
            print("Hover-only site priority, per-site and global disable/restore PASS",flush=True)

            # Migration: a user with legacy donerMode=true and no new preference
            # must still see replacement mode when reopening the popup.
            worker.evaluate("chrome.storage.local.remove('displayMode')")
            page.wait_for_function("document.querySelector('#price').hasAttribute('data-doner-metre-replaced')")
            popup.bring_to_front();popup.reload();replace.wait_for();assert replace.is_checked()
            print("Legacy donerMode=true migrates to replacement selector PASS",flush=True)
            under.check()
            page.bring_to_front();page.wait_for_function("!document.querySelector('#price').hasAttribute('data-doner-metre-replaced')")
            assert page.locator('#price').evaluate("e=>getComputedStyle(e).webkitTextFillColor")==initial['fill']
            assert page.evaluate("document.querySelector('#price').getAttribute('style')")==initial['style']
            assert page.evaluate("performance.timeOrigin")==initial['time']
            assert page.locator('[data-doner-metre-replaced]').count()==0
            page.wait_for_function("""()=>{const el=document.querySelector('#price'),tag=document.querySelector('[data-price="12.500 TL"]');return getComputedStyle(tag).visibility==='visible'&&tag.getBoundingClientRect().top>=el.getBoundingClientRect().bottom-1}""")
            assert worker.evaluate("chrome.storage.local.get(['displayMode','donerMode'])")=={'displayMode':'under','donerMode':False}
            assert not errors,errors
            print("Popup off restores original exactly without reload; no page errors PASS",flush=True)
            if capture:
                from PIL import Image,ImageDraw,ImageFont
                before=Image.open(Path(profile)/'before.png').convert('RGB')
                after=Image.open(Path(profile)/'after.png').convert('RGB')
                output=Image.new('RGB',(before.width*2+24,before.height+50),'#ece8e0')
                output.paste(before,(0,50));output.paste(after,(before.width+24,50))
                draw=ImageDraw.Draw(output);font=ImageFont.truetype(r'C:\Windows\Fonts\segoeuib.ttf',20)
                draw.text((24,12),"Normal mod",fill='#33473a',font=font)
                draw.text((before.width+48,12),"Döner Modu",fill='#33473a',font=font)
                output.resize((1480,470)).save(root/'assets/doner-mode.png')
        finally:ctx.close()
finally:server.shutdown()
