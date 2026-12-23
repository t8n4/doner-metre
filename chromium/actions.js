(() => {
  "use strict";
  const api=globalThis.chrome||globalThis.browser;
  const menus=[
    {id:"doner-metre-manual",page:"manual.html",tr:"Seçili fiyatı Döner Metre ile dönüştür",en:"Convert selected price with Döner Metre"},
    {id:"doner-metre-basket",page:"basket.html",tr:"Seçili fiyatı Döner Sepetine ekle",en:"Add selected price to Döner Basket"}
  ];
  if(!api?.contextMenus)return;
  function label(menu,lang){return lang==="en"?menu.en:menu.tr;}
  function register(){
    api.storage.local.get({lang:"tr"}, data=>{
      for(const menu of menus)api.contextMenus.remove(menu.id,()=>{
        void api.runtime.lastError;
        api.contextMenus.create({id:menu.id,title:label(menu,data.lang),contexts:["selection"],documentUrlPatterns:["http://*/*","https://*/*"]},()=>void api.runtime.lastError);
      });
    });
  }
  api.runtime.onInstalled.addListener(register);
  api.runtime.onStartup.addListener(register);
  api.storage.onChanged.addListener((changes,area)=>{
    if(area!=="local"||!changes.lang)return;
    for(const menu of menus)api.contextMenus.update(menu.id,{title:label(menu,changes.lang.newValue)},()=>{if(api.runtime.lastError)register();});
  });
  api.contextMenus.onClicked.addListener(info=>{
    const menu=menus.find(m=>m.id===info.menuItemId);
    if(!menu||typeof info.selectionText!=="string")return;
    // Selected text is passed only inside the extension and removed from the URL by the destination.
    const text=info.selectionText.trim().slice(0,512);
    if(!text)return;
    let encoded;
    try{encoded=encodeURIComponent(text);}catch{encoded=encodeURIComponent(text.replace(/[\uD800-\uDFFF]/g,"�"));}
    api.tabs.create({url:api.runtime.getURL(menu.page)+"#text="+encoded});
  });
})();
