(()=>{
  "use strict";
  const api=globalThis.chrome||globalThis.browser, sites=globalThis.DonerSites,main=document.querySelector("main");
  if(!api||!sites||!main)return;
  const panel=document.createElement("section");panel.id="dm-doner-mode";panel.className="dm-mode-panel";
  const group=document.createElement("fieldset");group.className="dm-mode-group";
  const title=document.createElement("legend");group.append(title);
  const row=document.createElement("div");row.className="dm-mode-options";
  const options=new Map();
  const description=document.createElement("p");description.id="dm-mode-description";description.className="dm-mode-description";
  for(const mode of ["under","hover","replace"]){
    const label=document.createElement("label"),radio=document.createElement("input"),caption=document.createElement("span");
    radio.name="dm-display-mode";radio.type="radio";radio.id="dm-display-mode-"+mode;radio.value=mode;radio.disabled=true;
    radio.setAttribute("aria-describedby","dm-mode-description");
    label.append(radio,caption);row.append(label);options.set(mode,{radio,caption});
  }
  group.append(row,description);panel.append(group);
  let lang="tr",current="under",ready=false;
  const labels={
    tr:{title:"Fiyat gösterimi",under:"Normal",hover:"Üzerine gelince",replace:"Döner Modu",
      descriptions:{
        under:"Gerçek fiyat görünür, yemek karşılığı uygun boşluk varsa altında gösterilir.",
        hover:"Gerçek fiyat görünür; yemek karşılığı yalnızca üzerine gelince gösterilir.",
        replace:"Güvenli ve sığan fiyatlar yemek karşılığıyla değiştirilir. Gerçek tutar için üzerine gel. Ödeme alanları korunur."
      }},
    en:{title:"Price display",under:"Normal",hover:"On hover",replace:"Döner Mode",
      descriptions:{
        under:"Keep the original price and show equivalents underneath when space allows.",
        hover:"Keep the original price and show equivalents only when hovered.",
        replace:"Replace only safe prices that fit. Hover for the real amount. Payment areas stay unchanged."
      }}
  };
  function render(){
    const copy=labels[lang];title.textContent=copy.title;
    for(const [mode,{radio,caption}] of options){radio.checked=current===mode;radio.disabled=!ready;caption.textContent=copy[mode];}
    description.textContent=copy.descriptions[current];
  }
  const anchor=main.querySelector("#dm-site-settings")||main.querySelector("form");
  main.insertBefore(panel,anchor||main.firstElementChild);render();
  let saved={displayMode:null,donerMode:false};
  api.storage.local.get({...saved,lang:"tr"},s=>{
    saved={displayMode:s.displayMode,donerMode:s.donerMode};current=sites.globalMode(saved);
    lang=s.lang==="en"?"en":"tr";ready=true;render();
  });
  row.addEventListener("change",e=>{
    const mode=e.target.value;
    if(!options.has(mode)||!e.target.checked)return;
    saved={displayMode:mode,donerMode:mode==="replace"};current=mode;render();
    api.storage.local.set(saved);
  });
  api.storage.onChanged.addListener((c,a)=>{
    if(a!=="local")return;
    if(c.displayMode)saved.displayMode=c.displayMode.newValue??null;
    if(c.donerMode)saved.donerMode=c.donerMode.newValue===true;
    current=sites.globalMode(saved);
    if(c.lang)lang=c.lang.newValue==="en"?"en":"tr";
    render();
  });
  document.getElementById("language")?.addEventListener("change",e=>{lang=e.target.value==="en"?"en":"tr";render();});
})();
