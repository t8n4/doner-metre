const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const listeners={},seen={menus:{},updates:{}};
const event=name=>({addListener:fn=>listeners[name]=fn});
const api={
  runtime:{onInstalled:event("install"),onStartup:event("startup"),getURL:x=>"chrome-extension://test/"+x},
  storage:{local:{get:(_defaults,fn)=>fn({lang:"tr"})},onChanged:event("change")},
  contextMenus:{remove:(_id,fn)=>fn(),create:(spec,fn)=>{seen.menus[spec.id]=spec;fn()},update:(id,spec,fn)=>{seen.updates[id]=spec;fn()},onClicked:event("click")},
  tabs:{create:tab=>{seen.tab=tab}}
};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../chromium/actions.js"),"utf8"),{globalThis:{chrome:api},encodeURIComponent});
listeners.install();
const manual=seen.menus["doner-metre-manual"],basket=seen.menus["doner-metre-basket"];
assert.equal(manual.title,"Seçili fiyatı Döner Metre ile dönüştür");
assert.equal(basket.title,"Seçili fiyatı Döner Sepetine ekle");
assert.equal(manual.contexts[0],"selection");assert.equal(basket.contexts[0],"selection");
listeners.change({lang:{newValue:"en"}},"local");
assert.match(seen.updates[manual.id].title,/Convert selected/);assert.match(seen.updates[basket.id].title,/Add selected/);
listeners.click({menuItemId:manual.id,selectionText:"€1,500.00 & #test",pageUrl:"https://example.com/private-page"});
assert.equal(decodeURIComponent(seen.tab.url.split("#text=")[1]),"€1,500.00 & #test");
assert.ok(seen.tab.url.startsWith("chrome-extension://test/manual.html#text="));
assert.ok(!seen.tab.url.includes("example.com"));
listeners.click({menuItemId:basket.id,selectionText:"123 TL"});
assert.ok(seen.tab.url.startsWith("chrome-extension://test/basket.html#text="));
seen.tab=null;
listeners.click({menuItemId:"unrelated",selectionText:"100 TL"});
assert.equal(seen.tab,null);
listeners.click({menuItemId:manual.id,selectionText:" ".repeat(100)});
assert.equal(seen.tab,null);
console.log("Context menu checks passed (manual and basket)");
