(()=>{
  "use strict";
  const D=globalThis.DonerMetre,B=globalThis.DonerBasket,api=globalThis.chrome||globalThis.browser;
  if(!D||!B||!api)return;
  const $=id=>document.getElementById(id);
  const i18n={
    tr:{subbrand:"Fiyatı yemeğe çevir.",converter:"Dönüştürücü",language:"Dil",eyebrow:"ALIŞVERİŞ KARŞILAŞTIRICI",title:"Döner Sepeti",intro:"Farklı ürünlerin toplamının kaç yemek ettiğini tek yerde gör.",itemsEyebrow:"SEPET",itemsTitle:"Ürünlerim",formTitle:"Yeni ürün ekle",editTitle:"Ürünü düzenle",product:"Ürün adı",productExample:"Örn. Kulaklık",price:"Birim fiyat",currency:"Para birimi",quantity:"Adet",add:"Sepete ekle",save:"Değişiklikleri kaydet",cancel:"Vazgeç",emptyTitle:"Sepetin henüz boş.",emptyText:"Yukarıdaki formdan veya sağ tık menüsünden bir ürün ekle.",clear:"Sepeti temizle",totalEyebrow:"TOPLAM",totalTitle:"Sepet karşılığı",total:"Toplam (TL)",knownTotal:"Bilinen toplam (TL)",equivHeading:"Yemek eşdeğerleri",rateHint:"Güncel kur ve yemek fiyatları eklenti ayarlarından alınır. Hesaplamalar yaklaşıktır.",footer:"Sepet verileri yalnızca tarayıcında saklanır.",item:"Ürün",edit:"Düzenle",remove:"Kaldır",clearConfirm:"Sepetteki tüm ürünleri kaldırmak istediğine emin misin?",invalid:"Geçerli bir fiyat ve 1–999 arasında adet gir.",added:"Ürün sepete eklendi.",saved:"Ürün güncellendi.",deleted:"Ürün kaldırıldı.",cleared:"Sepet temizlendi.",failed:"İşlem tamamlanamadı. Sepet dolu olabilir veya ürün kaldırılmış olabilir.",noRate:"Kur eksik. Bu ürün toplam TL değerine dahil edilmedi.",partial:"Bazı ürünlerde kur eksik. Bilinen toplam gösteriliyor; tam yemek karşılığı için eksik kurları güncelle.",noFood:"Eklenti ayarlarından bir yemek seç.",noItems:"Ürün eklediğinde yemek eşdeğerleri burada görünür.",selected:"Seçilen metin",multiple:"Birden fazla fiyat bulundu; ilkini kullandık. Kontrol et.",assumed:"Para birimi bulunamadı. Tutarı ve para birimini kontrol et.",missing:"Fiyat bulunamadı; elle girebilirsin.",units:(count,qty)=>count+" ürün · "+qty+" adet"},
    en:{subbrand:"Turn prices into food.",converter:"Converter",language:"Language",eyebrow:"SHOPPING COMPARISON",title:"Döner Basket",intro:"See the combined cost of different products in food equivalents.",itemsEyebrow:"BASKET",itemsTitle:"Your items",formTitle:"Add a new item",editTitle:"Edit item",product:"Product name",productExample:"e.g. Headphones",price:"Unit price",currency:"Currency",quantity:"Quantity",add:"Add to basket",save:"Save changes",cancel:"Cancel",emptyTitle:"Your basket is empty.",emptyText:"Add an item above or use the right-click menu.",clear:"Clear basket",totalEyebrow:"TOTAL",totalTitle:"Basket equivalents",total:"Total (TRY)",knownTotal:"Known total (TRY)",equivHeading:"Food equivalents",rateHint:"Exchange rates and food prices come from your extension settings. Results are approximate.",footer:"Your basket is stored only in your browser.",item:"Item",edit:"Edit",remove:"Remove",clearConfirm:"Are you sure you want to remove every item in the basket?",invalid:"Enter a valid price and a whole quantity between 1 and 999.",added:"Item added to basket.",saved:"Item updated.",deleted:"Item removed.",cleared:"Basket cleared.",failed:"Could not complete the action. The basket may be full or the item may no longer exist.",noRate:"Missing exchange rate. This item is not included in the TRY total.",partial:"Missing rates for some items. Only the known total is shown; update the missing rates for complete food equivalents.",noFood:"Select a food in the extension settings.",noItems:"Food equivalents appear here when you add items.",selected:"Selected text",multiple:"Multiple prices were found; the first one is used. Please double-check.",assumed:"No currency was detected. Check the amount and currency.",missing:"No price was detected; enter one below.",units:(count,qty)=>count+" item"+(count===1?"":"s")+" · "+qty+" unit"+(qty===1?"":"s")}
  };
  let storage={},items=[],lang="tr",editing=null,selectionText="",selectionKind="",busy=false,initialized=false;
  function t(name){return i18n[lang][name];}
  function format(value,code){
    try{return new Intl.NumberFormat(lang==="en"?"en-US":"tr-TR",{style:"currency",currency:code,currencyDisplay:"narrowSymbol",maximumFractionDigits:2}).format(value);}
    catch{return D.format(value,lang)+" "+code;}
  }
  function localize(){
    document.documentElement.lang=lang;document.title="Döner Metre · "+t("title");
    for(const e of document.querySelectorAll("[data-i18n]"))e.textContent=t(e.dataset.i18n);
    for(const e of document.querySelectorAll("[data-placeholder]"))e.placeholder=t(e.dataset.placeholder);
    $("language").value=lang;$("form-heading").textContent=t(editing?"editTitle":"formTitle");$("add").textContent=t(editing?"save":"add");
    const note=$("selection-note");note.hidden=!selectionText;
    if(selectionText)note.textContent=t("selected")+": "+selectionText+(selectionKind&&selectionKind!=="price"?" · "+t(selectionKind):"");
  }
  function populateCurrencies(preferred){
    const node=$("currency"),current=preferred||node.value||"TRY",settings=D.normalize(storage);
    const currencies=[...new Set(["TRY","USD","EUR","GBP",current,...items.map(x=>x.currency),...Object.keys(settings.rates).sort()])];
    let names;try{names=new Intl.DisplayNames([lang==="en"?"en":"tr"],{type:"currency"});}catch{}
    node.replaceChildren();
    for(const code of currencies){
      if(!/^[A-Z]{3}$/.test(code))continue;
      const option=document.createElement("option");option.value=code;let name="";
      try{name=names?.of(code)||"";}catch{}
      option.textContent=code+(name&&name!==code?" · "+name:"");node.append(option);
    }
    node.value=currencies.includes(current)?current:"TRY";
  }
  function status(key){$("form-status").textContent=key?t(key):"";}
  function resetForm(){
    editing=null;selectionText="";selectionKind="";
    $("name").value="";$("price").value="";$("quantity").value="1";
    populateCurrencies("TRY");$("cancel-edit").hidden=true;localize();
  }
  function prefill(){
    try{
      selectionText=new URLSearchParams(location.hash.slice(1)).get("text")?.slice(0,512)||"";
      if(location.hash)history.replaceState(null,"",location.pathname+location.search);
    }catch{selectionText="";}
    if(!selectionText)return;
    const parsed=B.selection(selectionText);selectionKind=parsed.kind;
    if(parsed.price!==null)$("price").value=D.format(parsed.price,lang);
    populateCurrencies(parsed.currency);
  }
  function drawFood(part){
    const el=document.createElement("div");el.className="result";
    const icon=document.createElement("div");icon.className="result-icon";icon.setAttribute("aria-hidden","true");
    try{icon.append(D.icon(part.key,part));}catch{icon.textContent=part.emoji||"🍽️";}
    const label=document.createElement("span");label.className="label";label.textContent=part.label;
    const value=document.createElement("strong");value.className="value";value.textContent=part.display;
    el.append(icon,label,value);return el;
  }
  function row(item){
    const el=document.createElement("article");el.className="item-row";el.dataset.id=item.id;
    const info=document.createElement("div"),title=document.createElement("div"),sub=document.createElement("div");
    title.className="item-title";title.textContent=item.name||t("item");
    sub.className="item-sub";sub.textContent=item.quantity+" × "+format(item.price,item.currency);
    info.append(title,sub);
    const total=document.createElement("div"),value=document.createElement("strong"),convert=document.createElement("small");
    total.className="item-total";value.textContent=format(item.subtotal,item.currency);
    if(item.tl!==null&&item.currency!=="TRY")convert.textContent="≈ "+format(item.tl,"TRY");
    else if(item.tl===null)convert.textContent=t("noRate");
    total.append(value,convert);
    const actions=document.createElement("div");actions.className="item-actions";
    const edit=document.createElement("button");edit.className="mini-btn";edit.type="button";edit.dataset.action="edit";edit.textContent=t("edit");edit.setAttribute("aria-label",t("edit")+" "+title.textContent);
    const remove=document.createElement("button");remove.className="mini-btn";remove.type="button";remove.dataset.action="remove";remove.textContent=t("remove");remove.setAttribute("aria-label",t("remove")+" "+title.textContent);
    edit.disabled=remove.disabled=busy;actions.append(edit,remove);
    el.append(info,total,actions);return el;
  }
  function render(){
    const calculation=B.total(items,{...storage,lang});
    $("item-count").textContent=calculation.count;
    $("total-label").textContent=t(calculation.complete?"total":"knownTotal");
    $("total").textContent=format(calculation.knownTRY,"TRY");
    $("units").textContent=t("units")(calculation.count,calculation.units);
    const warning=$("rate-warning");warning.hidden=calculation.complete;warning.textContent=calculation.complete?"":t("partial");
    const list=$("items");list.replaceChildren(...calculation.lines.map(row));
    $("empty").hidden=calculation.count!==0;
    $("clear").disabled=busy||calculation.count===0;
    $("add").disabled=busy;
    const breakdown=$("currency-breakdown");breakdown.replaceChildren();
    if(Object.keys(calculation.byCurrency).length>1||Object.keys(calculation.byCurrency).some(x=>x!=="TRY")){
      for(const [code,amount] of Object.entries(calculation.byCurrency).sort()){
        const line=document.createElement("div");line.className="currency-line";const label=document.createElement("span");label.textContent=code;
        const value=document.createElement("b");value.textContent=format(amount,code);line.append(label,value);breakdown.append(line);
      }
    }
    const equivalents=$("equivalents");equivalents.replaceChildren();
    if(calculation.count===0)$("no-equivalents").textContent=t("noItems");
    else if(!calculation.complete)$("no-equivalents").textContent="";
    else if(!calculation.equivalents.length)$("no-equivalents").textContent=t("noFood");
    else{$("no-equivalents").textContent="";equivalents.append(...calculation.equivalents.map(drawFood));}
  }
  function startEdit(item){
    editing=item.id;selectionText="";selectionKind="";
    $("name").value=item.name;$("price").value=D.format(item.price,lang);$("quantity").value=item.quantity;
    populateCurrencies(item.currency);$("cancel-edit").hidden=false;localize();status("");
    $("name").focus();$("item-form").scrollIntoView({behavior:"smooth",block:"nearest"});
  }
  async function run(operation,key,reset=false){
    if(busy)return;
    busy=true;render();status("");
    try{
      items=await operation();storage[B.KEY]=items;
      if(reset)resetForm();
      status(key);
    }catch{status("failed");}
    finally{busy=false;render();}
  }
  $("item-form").addEventListener("submit",event=>{
    event.preventDefault();
    const price=D.number($("price").value),quantity=Number($("quantity").value);
    const data={...(editing?{id:editing}:{}),name:$("name").value,price,currency:$("currency").value,quantity};
    if(price===null||!B.create(data)){status("invalid");return;}
    const id=editing;
    run(()=>id?B.update(api,data):B.add(api,data),id?"saved":"added",true);
  });
  $("cancel-edit").addEventListener("click",()=>{if(!busy){resetForm();status("");}});
  $("items").addEventListener("click",event=>{
    const button=event.target.closest("button[data-action]");if(!button||busy)return;
    const item=items.find(x=>x.id===button.closest("[data-id]")?.dataset.id);
    if(!item)return;
    if(button.dataset.action==="edit"){startEdit(item);return;}
    run(()=>B.remove(api,item.id),"deleted",editing===item.id);
  });
  $("clear").addEventListener("click",()=>{
    if(items.length&&!busy&&window.confirm(t("clearConfirm")))run(()=>B.clear(api),"cleared",true);
  });
  $("language").addEventListener("change",()=>{
    lang=$("language").value==="en"?"en":"tr";localize();populateCurrencies();render();status("");
  });
  api.storage.local.get(null,data=>{
    storage=data||{};items=B.normalize(storage[B.KEY]);lang=storage.lang==="en"?"en":"tr";
    populateCurrencies();prefill();localize();render();initialized=true;
  });
  api.storage.onChanged.addListener((changes,area)=>{
    if(area!=="local"||!initialized)return;
    for(const [key,item] of Object.entries(changes)){if(item.newValue===undefined)delete storage[key];else storage[key]=item.newValue;}
    if(B.KEY in changes){
      items=B.normalize(storage[B.KEY]);
      if(editing&&!items.some(x=>x.id===editing)&&!busy)resetForm();
    }
    populateCurrencies();render();
  });
})();
