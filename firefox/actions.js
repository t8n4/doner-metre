(() => {
  "use strict";
  const api=globalThis.chrome||globalThis.browser;
  const menuId="doner-metre-manual";
  if(!api?.contextMenus)return;
  function label(lang){return lang==="en"?"Convert selected price with Döner Metre":"Seçili fiyatı Döner Metre ile dönüştür";}
  function register(){
    api.storage.local.get({lang:"tr"}, data=>{
      const title=label(data.lang);
      api.contextMenus.remove(menuId,()=>{
        // The item may not exist yet on a fresh installation.
        void api.runtime.lastError;
        api.contextMenus.create({id:menuId,title,contexts:["selection"],documentUrlPatterns:["http://*/*","https://*/*"]},()=>void api.runtime.lastError);
      });
    });
  }
  api.runtime.onInstalled.addListener(register);
  api.runtime.onStartup.addListener(register);
  api.storage.onChanged.addListener((changes,area)=>{
    if(area!=="local"||!changes.lang)return;
    api.contextMenus.update(menuId,{title:label(changes.lang.newValue)},()=>{if(api.runtime.lastError)register();});
  });
  api.contextMenus.onClicked.addListener(info=>{
    if(info.menuItemId!==menuId||typeof info.selectionText!=="string")return;
    // The selected text remains inside the extension; no site URL or page content is sent elsewhere.
    const text=info.selectionText.trim().slice(0,512);
    if(!text)return;
    let encoded;
    try{encoded=encodeURIComponent(text);}catch{encoded=encodeURIComponent(text.replace(/[\uD800-\uDFFF]/g,"�"));}
    api.tabs.create({url:api.runtime.getURL("manual.html")+"#text="+encoded});
  });
})();
