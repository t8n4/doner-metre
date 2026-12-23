(()=>{
  "use strict";
  const api=globalThis.chrome||globalThis.browser, main=document.querySelector("main");
  if(!api||!main)return;
  const panel=document.createElement("section");panel.id="dm-doner-mode";panel.className="dm-mode-panel";
  const label=document.createElement("label");label.className="dm-mode-label";label.htmlFor="dm-doner-mode-enabled";
  const copy=document.createElement("span"),title=document.createElement("strong"),description=document.createElement("small");
  copy.append(title,description);
  const toggle=document.createElement("input");toggle.id="dm-doner-mode-enabled";toggle.type="checkbox";toggle.disabled=true;
  label.append(copy,toggle);panel.append(label);
  let lang="tr";
  const labels={
    tr:{title:"Döner Modu",description:"Yalnızca güvenli ve sığan fiyatlar. Gerçek tutarı görmek için üzerine gel veya modu kapat. Ödeme alanları ve sadece üzerine gelme modundaki siteler değişmez."},
    en:{title:"Döner Mode",description:"Only safe prices that fit. Hover for the real amount or turn off the mode. Payment areas and hover-only sites stay unchanged."}
  };
  function render(){title.textContent=labels[lang].title;description.textContent=labels[lang].description;}
  const anchor=main.querySelector("#dm-site-settings")||main.querySelector("form");
  main.insertBefore(panel,anchor||main.firstElementChild);
  render();
  api.storage.local.get({donerMode:false,lang:"tr"},s=>{toggle.checked=s.donerMode===true;lang=s.lang==="en"?"en":"tr";toggle.disabled=false;render();});
  toggle.addEventListener("change",()=>api.storage.local.set({donerMode:toggle.checked}));
  api.storage.onChanged.addListener((c,a)=>{if(a!=="local")return;if(c.donerMode)toggle.checked=c.donerMode.newValue===true;if(c.lang){lang=c.lang.newValue==="en"?"en":"tr";render();}});
  document.getElementById("language")?.addEventListener("change",e=>{lang=e.target.value==="en"?"en":"tr";render();});
})();
