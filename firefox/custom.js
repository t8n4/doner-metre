(() => {
  "use strict";
  const api=globalThis.chrome||globalThis.browser,D=globalThis.DonerMetre,$=id=>document.getElementById(id);
  const text={
    tr:{language:"Dil",calculator:"Hesaplayıcı",yourMenu:"Yemeklerin",title:"Özel yemekler",intro:"Kendi favorilerini ekle, fiyatını ve görselini belirle.",
      selectionHint:"Aktif yemekler web sayfalarında ve hesaplayıcıda gösterilir.",
      name:"Yemek adı",price:"Birim fiyat (TL)",emoji:"Emoji / simge",picture:"Kendi görselin (isteğe bağlı)",preview:"Görsel önizleme",
      removeImage:"Görseli kaldır",imageHint:"PNG, JPG, WebP veya GIF. Görsel cihazında 64 × 64 boyuta küçültülür.",
      active:"Aktif",cancel:"Vazgeç",new:"Yeni yemek ekle",edit:"Yemeği düzenle",save:"Kaydet",add:"Yemeği ekle",delete:"Sil",
      empty:"Henüz özel yemek yok. İlkini formdan ekle!",invalid:"Geçerli bir isim ve pozitif fiyat gir.",large:"Görsel 5 MB veya daha küçük olmalı.",
      imageError:"Görsel okunamadı.",limit:"En fazla 12 özel yemek eklenebilir.",saved:"Kaydedildi.",deleted:"Yemek silindi.",error:"Kaydedilemedi.",loading:"Görsel hazırlanıyor…",
      nameExample:"Örn. Lahmacun",count:"Özel yemek sayısı",footer:"Yemekler ve görseller cihazında saklanır."},
    en:{language:"Language",calculator:"Calculator",yourMenu:"Your foods",title:"Custom foods",intro:"Add your favourites with your own price and image.",
      selectionHint:"Active foods appear on websites and in the calculator.",
      name:"Food name",price:"Unit price (TRY)",emoji:"Emoji / icon",picture:"Your own image (optional)",preview:"Image preview",
      removeImage:"Remove image",imageHint:"PNG, JPG, WebP or GIF. Images are resized locally to 64 × 64.",
      active:"Active",cancel:"Cancel",new:"Add a custom food",edit:"Edit food",save:"Save",add:"Add food",delete:"Delete",
      empty:"No custom foods yet. Add your first from the form!",invalid:"Enter a valid name and positive price.",large:"Choose an image up to 5 MB.",
      imageError:"Could not read the image.",limit:"You can add up to 12 custom foods.",saved:"Saved.",deleted:"Food deleted.",error:"Could not save.",loading:"Preparing image…",
      nameExample:"e.g. Lahmacun",count:"Custom food count",footer:"Foods and images are kept on your device."}
  };
  let current=D.normalize(),lang="tr",editing=null,image="",busy=false,writing=false,inited=false,uploadGeneration=0,statusKey="",statusError=false;
  const t=k=>text[lang][k];
  function status(key,error=false){
    statusKey=key;statusError=error;
    $("foodStatus").textContent=key?t(key):"";
    $("foodStatus").classList.toggle("error",error);
  }
  function controlState(){
    $("saveFood").disabled=busy||writing||!inited;
    $("clearImage").disabled=!image&&!busy;
  }
  function preview(){
    $("foodPreview").replaceChildren(D.icon("custom-preview",{key:"custom-preview",label:t("preview"),price:1,emoji:$("foodEmoji").value,image}));
    controlState();
  }
  function formLabels(){
    $("formTitle").textContent=t(editing?"edit":"new");
    $("saveFood").textContent=t(editing?"save":"add");
    $("cancelEdit").hidden=!editing;
  }
  function form(food){
    uploadGeneration++;busy=false;editing=food?.key||null;image=food?.image||"";
    $("foodName").value=food?.label||"";$("foodPrice").value=food?D.format(food.price,lang):"";
    $("foodEmoji").value=food?.emoji||"🍽️";$("foodImage").value="";
    formLabels();preview();
  }
  function localize(){
    document.documentElement.lang=lang;document.title="Döner Metre · "+t("title");
    $("language").value=lang;
    document.querySelectorAll("[data-c]").forEach(el=>{el.textContent=t(el.dataset.c);});
    $("foodName").placeholder=t("nameExample");$("foodPreview").setAttribute("aria-label",t("preview"));
    formLabels();status(statusKey,statusError);render();
  }
  function annotate(control,key,action){control.dataset.foodKey=key;control.dataset.action=action;return control;}
  function button(food,action,key,handler){
    const btn=annotate(document.createElement("button"),food.key,action);
    btn.type="button";btn.textContent=t(key);btn.disabled=writing;btn.addEventListener("click",handler);
    return btn;
  }
  function render(){
    const list=$("foodList"),focused=document.activeElement;
    const focusData=list.contains(focused)?[focused.dataset.foodKey,focused.dataset.action]:null;
    $("count").textContent=current.customFoods.length+" / 12";$("count").setAttribute("aria-label",t("count")+": "+current.customFoods.length+" / 12");
    list.replaceChildren();
    if(current.customFoods.length)list.setAttribute("role","list");else list.removeAttribute("role");
    if(!current.customFoods.length){
      const empty=document.createElement("p");empty.className="empty-state";empty.textContent=t("empty");list.append(empty);
    }
    for(const food of current.customFoods){
      const item=document.createElement("div");item.className="food-item";item.setAttribute("role","listitem");
      const info=document.createElement("span");info.className="food-info";
      const label=document.createElement("b"),price=document.createElement("small");
      label.id="food-label-"+food.key;label.textContent=food.label;price.textContent=D.format(food.price,lang)+" ₺";info.append(label,price);
      const buttons=document.createElement("div");buttons.className="buttons";
      const activeLabel=document.createElement("label");activeLabel.className="food-active";
      const active=annotate(document.createElement("input"),food.key,"select");
      active.type="checkbox";active.checked=current.selected.includes(food.key);
      active.disabled=writing;active.setAttribute("aria-label",food.label+": "+t("active"));
      active.addEventListener("change",()=>changeSelection(food.key,active.checked));
      const activeText=document.createElement("span");activeText.textContent=t("active");activeLabel.append(active,activeText);
      const edit=button(food,"edit","edit",()=>{if(writing)return;form(food);status("");$("foodName").focus();});edit.setAttribute("aria-describedby",label.id);
      const del=button(food,"delete","delete",()=>remove(food.key));del.className="delete";del.setAttribute("aria-describedby",label.id);
      buttons.append(activeLabel,edit,del);
      item.append(D.icon(food.key,food),info,buttons);list.append(item);
    }
    if(focusData){
      const previous=[...list.querySelectorAll("[data-food-key]")].find(el=>el.dataset.foodKey===focusData[0]&&el.dataset.action===focusData[1]);
      if(previous&&!previous.disabled)previous.focus({preventScroll:true});
      else if(!previous)$("foodName").focus({preventScroll:true});
    }
    controlState();
  }
  // Only the relevant keys are written back. Always read latest settings
  // before mutations so selections made from other extension pages survive.
  function commit(makeData,done){
    if(writing||!inited)return;writing=true;controlState();
    const focused=document.activeElement;
    api.storage.local.get(D.defaults,values=>{
      if(api.runtime.lastError){writing=false;status("error",true);render();return;}
      const latest=D.normalize(values),data=makeData(latest);
      if(!data){writing=false;current=latest;render();return;}
      api.storage.local.set(data,()=>{
        writing=false;
        if(api.runtime.lastError){status("error",true);render();return;}
        current=D.normalize({...latest,...data});render();done?.();
        if(focused=== $("saveFood"))$("foodName").focus({preventScroll:true});
      });
    });
  }
  function remove(key){
    commit(c=>({customFoods:c.customFoods.filter(f=>f.key!==key),selected:c.selected.filter(k=>k!==key)}),
      ()=>{if(editing===key)form(null);status("deleted");});
  }
  function changeSelection(key,checked){
    commit(c=>{
      if(!c.customFoods.some(f=>f.key===key))return null;
      return {selected:checked?[...new Set([...c.selected,key])]:c.selected.filter(k=>k!==key)};
    },()=>status("saved"));
  }
  $("foodEmoji").addEventListener("input",preview);
  for(const id of ["foodName","foodPrice","foodEmoji"])$(id).addEventListener("input",()=>{if(!busy&&statusKey)status("");});
  $("language").addEventListener("change",e=>{lang=e.target.value==="en"?"en":"tr";localize();});
  $("clearImage").addEventListener("click",()=>{
    uploadGeneration++;busy=false;image="";$("foodImage").value="";status("");preview();
  });
  $("cancelEdit").addEventListener("click",()=>{form(null);status("");$("foodName").focus();});
  $("foodImage").addEventListener("change",async()=>{
    const file=$("foodImage").files[0];
    if(!file)return;
    const generation=++uploadGeneration;
    if(file.size>5*1024*1024||!/^image\/(png|jpeg|webp|gif)$/.test(file.type)){
      busy=false;status("large",true);$("foodImage").value="";controlState();return;
    }
    busy=true;status("loading");controlState();
    let url;
    try{
      url=URL.createObjectURL(file);const img=new Image();img.src=url;await img.decode();
      if(generation!==uploadGeneration)return;
      const canvas=document.createElement("canvas");canvas.width=canvas.height=64;
      const ctx=canvas.getContext("2d"),scale=Math.min(64/img.naturalWidth,64/img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale;
      ctx.drawImage(img,(64-w)/2,(64-h)/2,w,h);
      const data=canvas.toDataURL("image/png");if(data.length>40960)throw Error("size");
      image=data;status("");preview();
    }catch(e){if(generation===uploadGeneration)status("imageError",true);}
    finally{if(url)URL.revokeObjectURL(url);if(generation===uploadGeneration){busy=false;controlState();}}
  });
  $("customForm").addEventListener("submit",e=>{
    e.preventDefault();if(busy||writing||!inited)return;
    const key=editing||"custom-"+crypto.randomUUID();
    const food=D.sanitizeFood({key,label:$("foodName").value,price:D.number($("foodPrice").value),emoji:$("foodEmoji").value,image,rev:Date.now()});
    if(!food){status("invalid",true);return;}
    commit(c=>{
      const exists=c.customFoods.some(f=>f.key===key);
      if(!exists&&c.customFoods.length>=12){status("limit",true);return null;}
      const foods=exists?c.customFoods.map(f=>f.key===key?food:f):[...c.customFoods,food];
      return {customFoods:foods,selected:exists?c.selected:[...new Set([...c.selected,key])]};
    },()=>{form(null);status("saved");});
  });
  api.storage.local.get(D.defaults,values=>{
    current=D.normalize(values);lang=current.lang;inited=true;form(null);localize();
  });
  api.storage.onChanged.addListener((changes,area)=>{
    if(area!=="local"||!inited||writing||(!changes.customFoods&&!changes.selected))return;
    const next={...current};
    if(changes.customFoods)next.customFoods=changes.customFoods.newValue||[];
    if(changes.selected)next.selected=changes.selected.newValue;
    current=D.normalize(next);render();
  });
  controlState();
})();
