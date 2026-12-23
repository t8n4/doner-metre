(() => {
  "use strict";
  const D=globalThis.DonerMetre,B=globalThis.DonerBasket,api=globalThis.chrome||globalThis.browser;
  if(!D||!B||!api)return;
  const $=id=>document.getElementById(id);
  const texts={
    tr:{subbrand:"Fiyatı yemeğe çevir.",language:"Dil",eyebrow:"MANUEL DÖNÜŞTÜRÜCÜ",title:"Bu fiyat kaç yemek eder?",intro:"Fiyatı gir, karşılığını hesapla ve kendi paylaşım kartını oluştur.",inputs:"Fiyat bilgileri",amount:"Tutar",currency:"Para birimi",product:"Ürün adı (isteğe bağlı)",productExample:"Örneğin: Oyun konsolu",settingsHint:"Yemek fiyatları, gramajlar ve kurlar eklenti ayarlarından alınır.",results:"Yemek karşılığı",cardEyebrow:"PAYLAŞ",cardTitle:"Paylaşım kartı",emptyCard:"Geçerli bir fiyat girince kart burada oluşur.",download:"PNG indir",copy:"Görseli kopyala",footer:"Kart tamamen cihazında oluşturulur. Sonuçlar yaklaşık değerlerdir.",invalid:"Geçerli bir fiyat gir.",rate:"Bu para birimi için geçerli kur yok. Başka bir para birimi seçebilir veya eklenti ayarlarından kurları güncelleyebilirsin.",noFood:"Eklenti ayarlarından en az bir yemek seç.",selected:"Seçilen metin",verify:"Birden fazla fiyat bulundu; ilk fiyatı kullandık. Kontrol edebilirsin.",assumed:"Para birimi bulunamadı. Tutarı ve para birimini kontrol et.",missing:"Fiyat bulunamadı. Aşağıdaki alanlara elle girebilirsin.",cardDefault:"Bu fiyat kaç yemek eder?",worth:"YEMEK KARŞILIĞI",disclaimer:"Yaklaşık karşılık · Döner Metre",copied:"Görsel panoya kopyalandı.",copyFailed:"Panoya kopyalanamadı. PNG dosyasını indirip paylaşabilirsin.",downloaded:"PNG dosyası hazır.",renderFailed:"Kart oluşturulamadı. Tekrar deneyebilirsin.",addBasket:"Sepete ekle",viewBasket:"Sepeti aç",basketAdded:"Ürün Döner Sepetine eklendi.",basketFailed:"Sepete eklenemedi. Fiyatı kontrol et veya sepeti boşalt."},
    en:{subbrand:"Turn prices into food.",language:"Language",eyebrow:"MANUAL CONVERTER",title:"How much food is this worth?",intro:"Enter a price, calculate its food equivalents and make your own share card.",inputs:"Price details",amount:"Amount",currency:"Currency",product:"Product name (optional)",productExample:"Example: Game console",settingsHint:"Food prices, portions and exchange rates come from your extension settings.",results:"Food equivalents",cardEyebrow:"SHARE",cardTitle:"Share card",emptyCard:"Your card appears here when you enter a valid price.",download:"Download PNG",copy:"Copy image",footer:"The card is generated on your device. Results are approximate.",invalid:"Enter a valid price.",rate:"No valid exchange rate is available for this currency. Choose another currency or update the rates in extension settings.",noFood:"Select at least one food in the extension settings.",selected:"Selected text",verify:"Multiple prices were found; the first one is used. Please double-check.",assumed:"No currency was detected. Check the amount and currency.",missing:"No price was detected. Enter one below.",cardDefault:"How much food is this worth?",worth:"FOOD EQUIVALENT",disclaimer:"Approximate equivalents · Döner Metre",copied:"Image copied to your clipboard.",copyFailed:"Could not copy the image. Download the PNG and share it instead.",downloaded:"PNG file ready.",renderFailed:"Couldn't create the card. Try again.",addBasket:"Add to basket",viewBasket:"View basket",basketAdded:"Item added to Döner Basket.",basketFailed:"Could not add the item. Check the price or make room in the basket."}
  };
  let storage={},lang="tr",selectedText="",selectionHint="",initialized=false;
  let generation=0,timer=null,cardReady=false,basketBusy=false;
  const iconCache=new Map();let logoPromise=null;
  function t(key){return texts[lang][key];}
  function localization(){
    document.documentElement.lang=lang;
    document.title=lang==="en"?"Döner Metre · Convert":"Döner Metre · Dönüştür";
    for(const e of document.querySelectorAll("[data-i18n]"))e.textContent=t(e.dataset.i18n);
    for(const e of document.querySelectorAll("[data-placeholder]"))e.placeholder=t(e.dataset.placeholder);
    $("language").value=lang;
    $("card").setAttribute("aria-label",t("cardTitle"));
    const note=$("selection-note");
    note.hidden=!selectedText;
    if(selectedText)note.textContent=t("selected")+": "+selectedText+(selectionHint?" · "+t(selectionHint):"");
  }
  function formatPrice(amount,currency){
    try{return new Intl.NumberFormat(lang==="en"?"en-US":"tr-TR",{style:"currency",currency,maximumFractionDigits:2,currencyDisplay:"narrowSymbol"}).format(amount);}
    catch{return D.format(amount,lang)+" "+currency;}
  }
  function initSelection(){
    try{
      selectedText=new URLSearchParams(location.hash.slice(1)).get("text")?.slice(0,512)||"";
      if(location.hash)history.replaceState(null,"",location.pathname+location.search);
    }catch{selectedText="";}
    if(!selectedText)return;
    const found=D.find(selectedText);
    if(found.length){
      $("amount").value=D.format(found[0].value,lang);
      $("currency").dataset.selection=found[0].currency;
      if(found.length>1)selectionHint="verify";
    }else{
      const amount=selectedText.match(/\d(?:[\d.,\u00a0\u202f ]*\d)?/u);
      const parsed=amount?D.number(amount[0]):null;
      if(parsed!==null){$("amount").value=D.format(parsed,lang);selectionHint="assumed";}
      else selectionHint="missing";
    }
  }
  function populateCurrencies(settings){
    const select=$("currency"),old=select.dataset.selection||select.value||"TRY";
    delete select.dataset.selection;
    const codes=[...new Set(["TRY","USD","EUR","GBP",old,...Object.keys(settings.rates).sort()])];
    select.replaceChildren();
    let displayNames;
    try{displayNames=new Intl.DisplayNames([lang==="en"?"en":"tr"],{type:"currency"});}catch{}
    for(const code of codes){
      if(!/^[A-Z]{3}$/.test(code))continue;
      const option=document.createElement("option");option.value=code;
      let name="";
      try{name=displayNames?.of(code)||"";}catch{}
      option.textContent=code+(name&&name!==code?" · "+name:"");
      select.append(option);
    }
    select.value=codes.includes(old)?old:"TRY";
  }
  function getIcon(part){
    try{
      const node=D.icon(part.key,part);
      if(node instanceof Element)return node;
    }catch{}
    const fallback=document.createElement("span");
    fallback.textContent=part.emoji||"🍽️";
    return fallback;
  }
  function showResults(parts){
    const list=$("results");list.replaceChildren();
    for(const part of parts){
      const item=document.createElement("div");item.className="result";
      const icon=document.createElement("div");icon.className="result-icon";icon.setAttribute("aria-hidden","true");icon.append(getIcon(part));
      const label=document.createElement("span");label.className="label";label.textContent=part.label;
      const value=document.createElement("strong");value.className="value";value.textContent=part.display;
      item.append(icon,label,value);list.append(item);
    }
  }
  function loadImage(src){
    return new Promise(resolve=>{
      const image=new Image(),timeout=setTimeout(()=>resolve(null),1800);
      image.onload=()=>{clearTimeout(timeout);resolve(image);};
      image.onerror=()=>{clearTimeout(timeout);resolve(null);};image.src=src;
    });
  }
  function partVisual(part){
    let src="";
    if(typeof part.image==="string"&&/^data:image\/png;base64,[a-z0-9+/=]+$/i.test(part.image))src=part.image;
    else if(part.custom)return Promise.resolve(null);
    const icon=getIcon(part);
    if(!src&&icon.tagName.toLowerCase()==="svg"){
      src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(icon));
    }else if(!src&&icon.tagName.toLowerCase()==="img"){
      const raw=icon.getAttribute("src")||"";
      if(/^data:image\/png;base64,[a-z0-9+/=]+$/i.test(raw))src=raw;
    }
    if(!src)return Promise.resolve(null);
    if(!iconCache.has(src)){
      if(iconCache.size>=64)iconCache.clear();
      iconCache.set(src,loadImage(src));
    }
    return iconCache.get(src);
  }
  function round(ctx,x,y,w,h,r,color){
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=color;ctx.fill();
  }
  function fit(ctx,text,width,size,min=18,weight=700){
    ctx.font=weight+" "+size+"px system-ui, sans-serif";
    while(size>min&&ctx.measureText(text).width>width){size-=2;ctx.font=weight+" "+size+"px system-ui, sans-serif";}
    if(ctx.measureText(text).width<=width)return text;
    const chars=Array.from(text);while(chars.length&&ctx.measureText(chars.join("")+"…").width>width)chars.pop();
    return chars.join("")+"…";
  }
  async function drawCard(amount,currency,settings,parts,product,id){
    const images=await Promise.all(parts.map(partVisual));
    if(id!==generation)return;
    const canvas=$("card"),ctx=canvas.getContext("2d",{alpha:false});
    if(!ctx)throw Error("canvas unavailable");
    const width=1200,columns=parts.length===1?1:parts.length>8?3:2;
    const rows=Math.ceil(parts.length/columns),top=378,rowHeight=160,pad=58,gutter=18,height=top+rows*rowHeight+99;
    canvas.width=width;canvas.height=height;
    const gradient=ctx.createLinearGradient(0,0,width,height);gradient.addColorStop(0,"#163728");gradient.addColorStop(.64,"#244836");gradient.addColorStop(1,"#405b39");
    ctx.fillStyle=gradient;ctx.fillRect(0,0,width,height);
    ctx.globalAlpha=.12;ctx.fillStyle="#d3e6be";ctx.beginPath();ctx.arc(width-80,-35,270,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(35,height+55,300,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
    round(ctx,pad,48,70,70,20,"#f3ebd5");
    const logo=await (logoPromise??=loadImage(api.runtime.getURL("icons/icon128.png")));
    if(id!==generation)return;
    if(logo)ctx.drawImage(logo,pad+9,57,52,52);
    else{ctx.font="42px sans-serif";ctx.fillText("🌯",pad+7,101);}
    ctx.fillStyle="#fff9e9";ctx.font="700 32px system-ui, sans-serif";ctx.fillText("Döner Metre",pad+91,93);
    ctx.font="700 22px system-ui, sans-serif";ctx.fillStyle="#c7d6bd";ctx.fillText(t("worth"),pad,161);
    const title=product||t("cardDefault");ctx.fillStyle="#fff9e9";ctx.fillText(fit(ctx,title,width-2*pad,50,28,700),pad,225);
    const amountText=formatPrice(amount,currency);
    ctx.fillStyle="#f0c779";ctx.fillText(fit(ctx,amountText,width-2*pad,90,42,800),pad,322);
    if(currency!=="TRY"){
      ctx.fillStyle="#d2e1cd";ctx.font="600 24px system-ui,sans-serif";ctx.fillText("≈ "+formatPrice(amount*settings.rates[currency],"TRY"),pad,355);
    }
    const cellWidth=(width-2*pad-(columns-1)*gutter)/columns;
    for(let i=0;i<parts.length;i++){
      const p=parts[i],x=pad+(i%columns)*(cellWidth+gutter),y=top+Math.floor(i/columns)*rowHeight;
      round(ctx,x,y,cellWidth,rowHeight-18,18,"#f7f2df");
      round(ctx,x+20,y+31,79,79,16,"#e3e8d5");
      if(images[i])ctx.drawImage(images[i],x+31,y+42,57,57);
      else{ctx.font="44px 'Segoe UI Emoji',sans-serif";ctx.fillText(p.emoji||"🍽️",x+29,y+89);}
      const textX=x+116,available=cellWidth-135;
      ctx.fillStyle="#244331";ctx.fillText(fit(ctx,p.display,available,52,25,800),textX,y+73);
      ctx.fillStyle="#4f6453";ctx.fillText(fit(ctx,p.label,available,23,17,600),textX,y+109);
    }
    ctx.fillStyle="#d2e1cd";ctx.font="600 22px system-ui,sans-serif";ctx.fillText(t("disclaimer"),pad,height-38);
    ctx.textAlign="right";ctx.fillText("github.com/t8n4/doner-metre",width-pad,height-38);ctx.textAlign="left";
    $("card").hidden=false;$("canvas-empty").hidden=true;
    cardReady=true;$("download").disabled=false;$("copy").disabled=!(navigator.clipboard?.write&&globalThis.ClipboardItem);
  }
  function refresh(){
    generation++;const id=generation;cardReady=false;
    $("download").disabled=true;$("copy").disabled=true;$("card-status").textContent="";
    if(timer!==null){clearTimeout(timer);timer=null;}
    const settings=D.normalize({...storage,lang});
    const amount=D.number($("amount").value),currency=$("currency").value;
    $("add-basket").disabled=basketBusy||amount===null||!B.create({price:amount,currency,quantity:1});
    let error="",parts=[];
    if(amount===null||!Number.isFinite(amount))error=t("invalid");
    else if(!(settings.rates[currency]>0)||!Number.isFinite(amount*settings.rates[currency]))error=t("rate");
    else if(!(parts=D.convert(amount,settings,currency,true).filter(p=>Number.isFinite(p.value))).length)error=t("noFood");
    const errorNode=$("error");
    errorNode.hidden=!error;errorNode.textContent=error;
    showResults(parts);
    if(error){$("card").hidden=true;$("canvas-empty").hidden=false;return;}
    const product=$("product").value.trim();
    timer=setTimeout(()=>{
      timer=null;
      drawCard(amount,currency,settings,parts,product,id).catch(()=>{if(id===generation)$("card-status").textContent=t("renderFailed");});
    },90);
  }
  function getBlob(){return new Promise((resolve,reject)=>$("card").toBlob(blob=>blob?resolve(blob):reject(Error("PNG unavailable")),"image/png"));}
  $("download").addEventListener("click",async()=>{
    if(!cardReady)return;
    try{
      const blob=await getBlob(),url=URL.createObjectURL(blob),a=document.createElement("a");
      a.href=url;a.download="DonerMetre-card.png";document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);$("card-status").textContent=t("downloaded");
    }catch{$("card-status").textContent=t("renderFailed");}
  });
  $("copy").addEventListener("click",async()=>{
    if(!cardReady)return;
    try{await navigator.clipboard.write([new ClipboardItem({"image/png":getBlob()})]);$("card-status").textContent=t("copied");}
    catch{$("card-status").textContent=t("copyFailed");}
  });
  $("add-basket").addEventListener("click",async()=>{
    if(basketBusy)return;
    const price=D.number($("amount").value),currency=$("currency").value;
    if(price===null||!B.create({price,currency,quantity:1}))return;
    basketBusy=true;$("add-basket").disabled=true;$("basket-status").textContent="";
    try{
      await B.add(api,{name:$("product").value.trim(),price,currency,quantity:1});
      $("basket-status").textContent=t("basketAdded");
    }catch{$("basket-status").textContent=t("basketFailed");}
    finally{basketBusy=false;const value=D.number($("amount").value);$("add-basket").disabled=value===null||!B.create({price:value,currency:$("currency").value,quantity:1});}
  });
  $("language").addEventListener("change",()=>{
    lang=$("language").value==="en"?"en":"tr";
    localization();populateCurrencies(D.normalize(storage));refresh();
  });
  for(const id of ["amount","currency","product"]){
    $(id).addEventListener(id==="currency"?"change":"input",()=>{$("basket-status").textContent="";refresh();});
  }
  api.storage.local.get(null,data=>{
    storage=data||{};lang=storage.lang==="en"?"en":"tr";initSelection();localization();populateCurrencies(D.normalize(storage));initialized=true;refresh();
  });
  api.storage.onChanged.addListener((changes,area)=>{
    if(area!=="local"||!initialized)return;
    if(Object.keys(changes).every(key=>key===B.KEY))return;
    for(const [key,value] of Object.entries(changes)){if(value.newValue===undefined)delete storage[key];else storage[key]=value.newValue;}
    populateCurrencies(D.normalize(storage));refresh();
  });
})();
