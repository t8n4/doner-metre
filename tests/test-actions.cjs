const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const listeners={},seen={};
const event=name=>({addListener:fn=>listeners[name]=fn});
const api={
  runtime:{onInstalled:event("install"),onStartup:event("startup"),getURL:x=>"chrome-extension://test/"+x},
  storage:{local:{get:(_defaults,fn)=>fn({lang:"tr"})},onChanged:event("change")},
  contextMenus:{remove:(_id,fn)=>fn(),create:(spec,fn)=>{seen.menu=spec;fn()},update:(_id,spec,fn)=>{seen.update=spec;fn()},onClicked:event("click")},
  tabs:{create:tab=>{seen.tab=tab}}
};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../chromium/actions.js"),"utf8"),{globalThis:{chrome:api},encodeURIComponent});
listeners.install();
assert.equal(seen.menu.title,"Seçili fiyatı Döner Metre ile dönüştür");
assert.equal(seen.menu.contexts[0],"selection");
listeners.change({lang:{newValue:"en"}},"local");
assert.match(seen.update.title,/Convert selected/);
listeners.click({menuItemId:seen.menu.id,selectionText:"€1,500.00 & #test",pageUrl:"https://example.com/private-page"});
assert.equal(decodeURIComponent(seen.tab.url.split("#text=")[1]),"€1,500.00 & #test");
assert.ok(seen.tab.url.startsWith("chrome-extension://test/manual.html#text="));
assert.ok(!seen.tab.url.includes("example.com"));
seen.tab=null;
listeners.click({menuItemId:"unrelated",selectionText:"100 TL"});
assert.equal(seen.tab,null);
listeners.click({menuItemId:seen.menu.id,selectionText:" ".repeat(100)});
assert.equal(seen.tab,null);
console.log("7 context menu checks passed");
