from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import HTTPServer, BaseHTTPRequestHandler
from threading import Thread
from tempfile import TemporaryDirectory
import os, json
capture=os.environ.get('DONER_CAPTURE_ASSETS')=='1'
root=Path(__file__).resolve().parents[1] if "__file__" in globals() and __file__!="<stdin>" else Path.home()/'Documents'/'doner-metre-github'
src=root/'chromium'
class Handler(BaseHTTPRequestHandler):
 def do_GET(self):
  self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.end_headers();self.wfile.write('<!doctype html><style>body{font:18px system-ui;padding:20px}article{width:450px;min-height:150px;padding:20px;background:#eee}</style><article><p id="price">450 TL</p><p id="usd">$25 USD</p><p id="raw">750,00</p></article>'.encode())
 def log_message(self,*a):pass
server=HTTPServer(('127.0.0.1',0),Handler);Thread(target=server.serve_forever,daemon=True).start()
browser=os.environ.get('DONER_BROWSER_PATH',r'C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe')
with sync_playwright() as p:
 with TemporaryDirectory(prefix='dm16-',ignore_cleanup_errors=True) as profile:
  ctx=p.chromium.launch_persistent_context(profile,executable_path=browser,headless=True,args=['--disable-extensions-except='+str(src),'--load-extension='+str(src)],ignore_default_args=['--disable-extensions'],accept_downloads=True)
  try:
   worker=ctx.service_workers[0] if ctx.service_workers else ctx.wait_for_event('serviceworker',timeout=12000)
   base=worker.url.rsplit('/',1)[0]
   page=ctx.new_page();page.goto(f'http://127.0.0.1:{server.server_port}/');page.wait_for_selector('[data-price="450 TL"]',state='attached')
   origin=page.evaluate('performance.timeOrigin')
   editor=ctx.new_page();editor.goto(base+'/custom.html');editor.wait_for_function("document.querySelector('#saveFood').textContent.length>0")
   editor.locator('#foodName').fill('Lahmacun');editor.locator('#foodPrice').fill('100');editor.locator('#foodEmoji').fill('🍕')
   editor.locator('#foodImage').set_input_files(str(root/'tests/fixtures/lahmacun.png'))
   editor.locator("#foodPreview image").wait_for(state="attached")
   editor.locator('#saveFood').click();editor.get_by_text('Lahmacun',exact=True).wait_for()
   if capture:editor.screenshot(path=str(root/'assets'/'custom-foods.png'),full_page=True)
   stored=worker.evaluate("chrome.storage.local.get(['customFoods','selected'])");assert stored['customFoods'][0]['image'].startswith('data:image/png;base64,');assert stored['customFoods'][0]['key'] in stored['selected']
   page.bring_to_front();page.wait_for_function("document.querySelector('[data-price=\"450 TL\"]').getAttribute('aria-label').includes('4,5 Lahmacun')")
   assert page.evaluate('performance.timeOrigin')==origin;assert page.locator('[data-price="450 TL"]').locator('image').count()==1
   print('custom food add, image, active selection and live page update PASS',flush=True)
   worker.evaluate("chrome.storage.local.set({siteProfiles:{'127.0.0.1':{enabled:true,mode:'hover',size:'large'}}})")
   page.wait_for_function("()=>{const e=document.querySelector('[data-price=\"450 TL\"]'); return e&&getComputedStyle(e.shadowRoot.querySelector('.row')).fontSize==='15px'&&getComputedStyle(e).visibility==='hidden'}")
   page.locator('#price').hover();page.wait_for_function("document.querySelector('[data-doner-metre-hover]') && getComputedStyle(document.querySelector('[data-doner-metre-hover]')).visibility==='visible'")
   worker.evaluate("chrome.storage.local.set({siteProfiles:{'127.0.0.1':{enabled:false,mode:'hover',size:'large'}}})");page.wait_for_function("!document.querySelector('[data-doner-metre]')")
   worker.evaluate("chrome.storage.local.set({siteProfiles:{}})");page.wait_for_selector('[data-price="450 TL"]',state='attached')
   assert page.evaluate('performance.timeOrigin')==origin
   print('site mode, large size, hover, disable and reset WITHOUT reload PASS',flush=True)
   manual=ctx.new_page();manual.goto(base+'/manual.html#text=750%20TL');manual.locator("#download:not([disabled])").wait_for(state="attached")
   assert manual.locator('#amount').input_value() in ('750','750,00','750.00')
   assert 'Lahmacun' in manual.locator('#results').inner_text()
   manual.locator('#product').fill('Örnek oyun konsolu') 
   manual.locator("#download:not([disabled])").wait_for(state="attached")
   if capture:manual.screenshot(path=str(root/'assets'/'manual.png'),full_page=True)
   with manual.expect_download() as dl:manual.locator('#download').click()
   target=Path(profile)/'card.png';dl.value.save_as(target);assert target.read_bytes()[:8]==b'\x89PNG\r\n\x1a\n' and target.stat().st_size>1000
   if capture:(root/'assets'/'share-card.png').write_bytes(target.read_bytes())
   print('manual selected price, custom-food card and PNG download PASS',flush=True)
   editor.bring_to_front();editor.get_by_role('button',name='Yemeği düzenle').click();editor.locator('#foodPrice').fill('150');editor.locator('#saveFood').click();editor.get_by_text('150 ₺',exact=True).wait_for()
   page.bring_to_front();page.wait_for_function("document.querySelector('[data-price=\"450 TL\"]').getAttribute('aria-label').includes('3 Lahmacun')")
   editor.bring_to_front();editor.get_by_role('button',name='Sil',exact=True).click();editor.get_by_text('Henüz özel yemek yok.',exact=False).wait_for()
   page.bring_to_front();page.wait_for_function("!document.querySelector('[data-price=\"450 TL\"]').getAttribute('aria-label').includes('Lahmacun')")
   print('custom edit and delete PASS',flush=True)
  finally:ctx.close()
server.shutdown()
