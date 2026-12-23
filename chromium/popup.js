(() => {
  const api=globalThis.chrome||globalThis.browser,D=globalThis.DonerMetre,$=id=>document.getElementById(id);
  const extra={intervalMinutes:3,rateChecked:0,rateHealth:[]};
  const links={"Frankfurter":"https://frankfurter.dev/","FloatRates":"https://www.floatrates.com/","Currency API":"https://github.com/fawazahmed0/exchange-api"};
  const messages={
    tr:{title:"Döner Metre",selectfood:"Yemek seç",foodhint:"Başlangıç fiyatları tahmini. Kutucuklardan değiştirebilirsin.",rates:"Döviz kurları",auto:"Otomatik güncelle",interval:"Aralık (dk)",sources:"Kaynaklar ve manuel kurlar",ratehint:"Kuru elle değiştirince otomatik güncelleme kapanır. Kaynaklar referans kuru sağlar; canlı alım-satım kuru değildir.",save:"Kaydet",privacy:"Sayfa verileri cihazında kalır.",price:"Fiyat gir",choose:"Yemek seç",check:"Kontrol",never:"Henüz kontrol edilmedi",source:"kaynak",pending:"Bekliyor",connected:"Bağlı",saved:"Kaydedildi",invalid:"Fiyat veya aralığı kontrol et.",failed:"Kaydedilemedi.",refreshing:"3 kaynak kontrol ediliyor…",ratefail:"Kur alınamadı, önbellek korunuyor.",fresh:"Son kontrol güncel.",updated:"kaynak güncellendi.",refresh:"Şimdi güncelle",enabled:"Eklentiyi etkinleştir",manual:"Manuel",skewer:"Şiş",serving:"Porsiyon",total:"Toplam",grams:"Gramaj",customLink:"＋ Özel yemek",manualLink:"Hesapla / kart",basketLink:"🧺 Sepet",customUnit:"1 adet fiyatı"},
    en:{title:"Döner Meter",selectfood:"Choose dishes",foodhint:"Estimated starting prices. Edit them in the cards.",rates:"Exchange rates",auto:"Auto refresh",interval:"Interval (min)",sources:"Sources and manual rates",ratehint:"Editing a rate turns off auto refresh. Sources provide reference rates, not live trading prices.",save:"Save",privacy:"Page data stays on your device.",price:"Enter a price",choose:"Choose a dish",check:"Checked",never:"Not checked yet",source:"sources",pending:"Pending",connected:"Connected",saved:"Saved",invalid:"Check the price or interval.",failed:"Couldn't save.",refreshing:"Checking 3 sources…",ratefail:"Rates unavailable; cached rates kept.",fresh:"Recently checked.",updated:"sources refreshed.",refresh:"Refresh now",enabled:"Enable extension",manual:"Manual",skewer:"Skewer",serving:"Serving",total:"Total",grams:"Weight",customLink:"＋ Custom food",manualLink:"Calculate / card",basketLink:"🧺 Basket",customUnit:"Price per item"}
  };
  let current=D.normalize(),extraState={...extra},lang="tr";
  const t=k=>messages[lang][k],grid=$("foodGrid");
  D.foods.forEach(food=>{
    const card=document.createElement("div");card.className="food-card";
    const choice=document.createElement("label");choice.className="food-choice";
    const check=document.createElement("input");check.type="checkbox";check.name="food";check.value=food.key;
    const name=document.createElement("strong");name.id="name-"+food.key;
    choice.append(D.icon(food.key),check,name);
    const portion=document.createElement("small");portion.id="portion-"+food.key;
    const price=document.createElement("label");price.className="food-price";
    const field=document.createElement("input");field.type="text";field.inputMode="decimal";field.id=food.key;field.required=true;
    const tl=document.createElement("b");tl.textContent="₺";price.append(field,tl);card.append(choice,portion,price);
    {
      const controls=document.createElement("label"); controls.className="qty-row";
      const caption=document.createElement("span");caption.id="qty-title-"+food.key;
      const select=document.createElement("select");select.id=food.key==="cag"?"cagShis":food.key==="iskender"?"iskenderPortion":food.key+"Grams";
      const opts=food.key==="cag"?Array.from({length:15},(_,i)=>i+1):food.key==="iskender"?[0.5,1,1.5,2,2.5]:Array.from({length:9},(_,i)=>50+i*25);
      for(const i of opts){const option=document.createElement("option");option.value=String(i);option.textContent=String(i);select.append(option);}
      controls.append(caption,select);const sum=document.createElement("small");sum.className="portion-total";sum.id="total-"+food.key;card.append(controls,sum);
    }
    grid.append(card);
  });
  function renderCustom(){
    for(const x of grid.querySelectorAll(".custom-food"))x.remove();
    for(const food of current.customFoods){
      const card=document.createElement("div");card.className="food-card custom-food";
      const choice=document.createElement("label");choice.className="food-choice";
      const check=document.createElement("input");check.type="checkbox";check.name="food";check.value=food.key;check.checked=current.selected.includes(food.key);check.setAttribute("aria-label",food.label);
      const name=document.createElement("strong");name.textContent=food.label;
      choice.append(D.icon(food.key,food),check,name);
      const portion=document.createElement("small");portion.textContent=t("customUnit");
      const price=document.createElement("span");price.className="custom-price";price.textContent=D.format(food.price,lang)+" ₺";card.append(choice,portion,price);grid.append(card);
    }
  }
  function localize(){
    document.documentElement.lang=lang;document.title=t("title");
    document.querySelectorAll("[data-t]").forEach(el=>el.textContent=t(el.dataset.t));
    $("refresh").title=t("refresh");$("refresh").setAttribute("aria-label",t("refresh"));
    $("enabled").setAttribute("aria-label",t("enabled"));
    D.foods.forEach(f=>{
      const name=lang==="en"?f.en:f.label; $("name-"+f.key).textContent=name;$("portion-"+f.key).textContent=lang==="en"?f.portionEn:f.portion;
      grid.querySelector('[value="'+f.key+'"]').setAttribute("aria-label",name);$(f.key).setAttribute("aria-label",name+(lang==="en"?" price":" fiyatı"));
    });
    for(const k of ["chicken","beef"]){$("qty-title-"+k).textContent=t("grams");$(k+"Grams").setAttribute("aria-label",t("grams"));for(const o of $(k+"Grams").options)o.textContent=o.value+" g";}
    $("qty-title-cag").textContent=t("skewer");$("qty-title-iskender").textContent=t("serving");
    $("cagShis").setAttribute("aria-label",t("skewer"));$("iskenderPortion").setAttribute("aria-label",t("serving"));
    for(const o of $("iskenderPortion").options)o.textContent=D.format(Number(o.value),lang);
    renderCustom();selectionUI();health();preview();
  }
  function chosen(){return [...grid.querySelectorAll("[name=food]:checked")].map(e=>e.value);}
  function selectionUI(){const count=chosen().length;$("selectedCount").textContent=count+"/"+(D.foods.length+current.customFoods.length);}
  grid.addEventListener("change",ev=>{if(ev.target.name==="food"){
    current.selected=chosen();selectionUI();preview();api.storage.local.set({selected:current.selected});
  }});
  function settings(){
    const rates={...current.rates};
    for(const code of ["USD","EUR","GBP"]){const el=$(code.toLowerCase()),val=D.number(el.value);if(el.dataset.edited==="yes"&&val>0)rates[code]=val;}
    return {enabled:$("enabled").checked,selected:chosen(),customFoods:current.customFoods,lang,...Object.fromEntries(D.foods.map(f=>[f.key,D.number($(f.key).value)])),autoRates:$("autoRates").checked,rates,intervalMinutes:Number($("interval").value),foodPriceVersion:1,cagUnitVersion:1,chickenGrams:Number($("chickenGrams").value)||100,beefGrams:Number($("beefGrams").value)||100,cagShis:Number($("cagShis").value)||2,iskenderPortion:Number($("iskenderPortion").value)||1};
  }
  function preview(){const v=settings();for(const k of ["chicken","beef"])$("total-"+k).textContent=t("total")+": "+D.format((v[k]||0)*v[k+"Grams"]/100,lang)+" ₺";$("total-cag").textContent=t("total")+": "+D.format((v.cag||0)*v.cagShis,lang)+" ₺";$("total-iskender").textContent=t("total")+": "+D.format((v.iskender||0)*v.iskenderPortion,lang)+" ₺";$("preview").replaceChildren();if(!D.foods.every(f=>v[f.key]>0)){$("preview").textContent=t("price");return;}if(!v.selected.length){$("preview").textContent=t("choose");return;}D.convert(450,v).forEach((x,i)=>{if(i)$("preview").append(" · ");$("preview").append(D.icon(x.key,x),document.createTextNode(x.display));});}
  function updateRateFields(){for(const c of ["USD","EUR","GBP"]){const el=$(c.toLowerCase());if(el.dataset.edited!=="yes"){el.value=D.format(current.rates[c]||0,lang);el.dataset.edited="no";}}}
  function health(){
    const h=extraState.rateHealth||[],good=h.filter(x=>x.ok).length;
    $("rateDate").textContent=extraState.rateChecked?t("check")+": "+new Date(extraState.rateChecked).toLocaleTimeString(lang==="en"?"en-GB":"tr-TR",{hour:"2-digit",minute:"2-digit"}):t("never");
    $("health").textContent=h.length?good+"/3 "+t("source"):"3 "+t("source");
    $("sources").replaceChildren();
    for(const name of Object.keys(links)){
      const info=h.find(x=>x.name===name),li=document.createElement("li"),a=document.createElement("a"),s=document.createElement("span");
      a.textContent=name;a.href=links[name];a.target="_blank";a.rel="noopener noreferrer";
      s.textContent=info?(info.ok?(info.date||t("connected")):lang==="en"?(info.status==="Zaman aşımı"?"Timeout":info.status==="Bekletiliyor"?"Backoff":info.status):info.status):t("pending");li.append(a,s);$("sources").append(li);
    }
  }
  function autoUI(){$("interval").disabled=!$("autoRates").checked;}
  api.storage.local.get({...D.defaults,...extra},data=>{
    current=D.normalize(data);extraState=data;lang=current.lang;$("language").value=lang;$("enabled").checked=current.enabled;
    D.foods.forEach(f=>$(f.key).value=D.format(current[f.key],lang));for(const k of ["chicken","beef"])$(k+"Grams").value=String(current[k+"Grams"]);$("cagShis").value=String(current.cagShis);$("iskenderPortion").value=String(current.iskenderPortion);
    $("autoRates").checked=current.autoRates;$("interval").value=data.intervalMinutes||3;
    grid.querySelectorAll("[name=food]").forEach(el=>el.checked=current.selected.includes(el.value));selectionUI();updateRateFields();autoUI();localize();
  });
  $("language").addEventListener("change",()=>{lang=$("language").value==="en"?"en":"tr";current.lang=lang;api.storage.local.set({lang});$("status").textContent="";updateRateFields();localize();});
  D.foods.forEach(f=>{
    const el=$(f.key);const save=()=>{const n=D.number(el.value);if(n>0&&n!==current[f.key]){current[f.key]=n;api.storage.local.set({[f.key]:n,foodPriceVersion:1,cagUnitVersion:1});}};
    el.addEventListener("input",save);el.addEventListener("change",save);
  });
  for(const k of ["cagShis","iskenderPortion","chickenGrams","beefGrams"])$(k).addEventListener("change",()=>{const n=Number($(k).value);current[k]=n;api.storage.local.set({[k]:n});preview();});
  for(const id of ["usd","eur","gbp"])$(id).addEventListener("input",()=>{$(id).dataset.edited="yes";$("autoRates").checked=false;autoUI();});
  $("settings").addEventListener("input",()=>{autoUI();preview();});
  $("enabled").addEventListener("change",()=>api.storage.local.set({enabled:$("enabled").checked}));
  $("settings").addEventListener("submit",ev=>{
    ev.preventDefault();const v=settings();
    if(!D.foods.every(f=>v[f.key]>0)||!Number.isInteger(v.intervalMinutes)||v.intervalMinutes<3||v.intervalMinutes>1440||["usd","eur","gbp"].some(id=>!(D.number($(id).value)>0))){$("status").textContent=t("invalid");return;}
    if(!v.autoRates&&["usd","eur","gbp"].some(id=>$(id).dataset.edited==="yes"))v.rateDate=t("manual");
    if(!["usd","eur","gbp"].some(id=>$(id).dataset.edited==="yes"))delete v.rates;
    api.storage.local.set(v,()=>{if(api.runtime.lastError){$("status").textContent=t("failed");return;}current=D.normalize({...current,...v});for(const id of ["usd","eur","gbp"])$(id).dataset.edited="no";updateRateFields();preview();$("status").textContent=t("saved");});
  });
  $("refresh").addEventListener("click",()=>{$("refresh").disabled=true;$("status").textContent=t("refreshing");api.runtime.sendMessage({type:"doner-refresh-rates"},res=>{
    $("refresh").disabled=false;if(api.runtime.lastError||!res?.ok){$("status").textContent=t("ratefail");return;}
    $("status").textContent=res.cached?t("fresh"):res.count+"/3 "+t("updated");api.storage.local.get({...D.defaults,...extra},data=>{current=D.normalize(data);extraState=data;updateRateFields();health();preview();});
  });});
  api.storage.onChanged.addListener((c,a)=>{if(a!=="local")return;for(const [k,v] of Object.entries(c)){if(k in extra)extraState[k]=v.newValue??extra[k];if(k==="rates"||k==="rateDate")current[k]=v.newValue;}if(c.customFoods||c.selected){current=D.normalize({...current,...Object.fromEntries(Object.entries(c).map(([k,v])=>[k,v.newValue]))});grid.querySelectorAll("[name=food]").forEach(el=>el.checked=current.selected.includes(el.value));renderCustom();selectionUI();preview();}updateRateFields();health();});
})();