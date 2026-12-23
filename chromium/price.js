((root) => {
  "use strict";
  const defaultRates = {TRY:1,USD:51.417,EUR:55.051,GBP:65.776};
  const foods=[{key:"chicken",label:"Tavuk döner",en:"Chicken döner",portion:"100 g fiyatı",portionEn:"Price per 100 g"},{key:"beef",label:"Et döner",en:"Beef döner",portion:"100 g fiyatı",portionEn:"Price per 100 g"},{key:"iskender",label:"İskender",en:"İskender kebab",portion:"1 porsiyon fiyatı",portionEn:"Price per serving"},{key:"cag",label:"Cağ kebabı",en:"Cağ kebab",portion:"1 şiş fiyatı",portionEn:"Price per skewer"}];
  const defaults = { enabled:true, mode:"both", lang:"tr", selected:null, chicken:200, beef:350, iskender:650, cag:310, cagShis:2, iskenderPortion:1, chickenGrams:100, beefGrams:100, rates:defaultRates, rateDate:"", autoRates:true, customFoods:[], siteProfiles:{}, donerMode:false, displayMode:null };
  const amount = "(?:\\d{1,3}(?:[.\\u00a0\\u202f ]\\d{3})+(?:,\\d{1,2})?|\\d{1,3}(?:,\\d{3})+(?:\\.\\d{1,2})?|\\d+(?:[,.]\\d{1,2})?)";
  const codes = "TRY|TL|USD|EUR|GBP|CAD|AUD|NZD|CHF|JPY|CNY|HKD|SGD|SEK|NOK|DKK|PLN|RUB|INR|KRW|BRL|MXN|SAR|AED|ZAR|HUF|CZK|RON|BGN|IDR|THB|MYR|PHP|VND|TWD|ILS|EGP|UAH|ARS|CLP|COP|PEN|KZT|PKR";
  const symbols = "US\\$|CA\\$|C\\$|AU\\$|A\\$|NZ\\$|HK\\$|S\\$|R\\$|₺|\\$|€|£|¥|₹|₽|₩|₪";
  const currency = "(?:"+codes+"|"+symbols+")";
  const pattern = new RegExp("(?<![\\p{L}\\d.,-])(?:("+currency+")[\\s\\u00a0]*("+amount+")(?![\\d.,])(?:[\\s\\u00a0]+("+codes+")(?![\\p{L}\\d]))?|("+amount+")[\\s\\u00a0]*("+currency+")(?![\\p{L}\\d]))","giu");
  const currencyHint = new RegExp("(?:"+codes+"|"+symbols+")","i");
  const mapping={"TL":"TRY","₺":"TRY","$":"USD","US$":"USD","C$":"CAD","CA$":"CAD","A$":"AUD","AU$":"AUD","NZ$":"NZD","HK$":"HKD","S$":"SGD","R$":"BRL","€":"EUR","£":"GBP","¥":"JPY","₹":"INR","₽":"RUB","₩":"KRW","₪":"ILS"};
  function code(s){s=String(s).toUpperCase();return mapping[s]||s;}
  function number(s) {
    s=String(s).replace(/[\s\u00a0\u202f]/g,"");
    if(!s || !/^\d[\d.,]*$/.test(s))return null;
    const dot=s.lastIndexOf("."),comma=s.lastIndexOf(",");
    if(dot!==-1&&comma!==-1){const sep=dot>comma?".":",";s=s.split(sep==="."?",":".").join("").replace(sep,".");}
    else if(dot!==-1||comma!==-1){const sep=dot!==-1?".":",";const p=s.split(sep);s=p.length===2&&p[1].length<=2?p.join("."):p.join("");}
    const n=Number(s);return Number.isFinite(n)&&n>=0?n:null;
  }
  function find(text) {
    return Array.from(String(text).matchAll(pattern),m=>({text:m[0],value:number(m[2]||m[4]),currency:code(m[3]||m[1]||m[5]),index:m.index})).filter(x=>x.value!==null);
  }
  function sanitizeFood(value) {
    if(!value||typeof value.key!=="string"||!/^custom-[a-z0-9-]{1,60}$/.test(value.key))return null;
    const label=String(value.label||"").trim().slice(0,48),price=Number(value.price);
    if(!label||!Number.isFinite(price)||price<=0||price>1e9)return null;
    const emoji=Array.from(String(value.emoji||"🍽️").trim()).slice(0,8).join("")||"🍽️";
    const image=typeof value.image==="string"&&value.image.length<=40960&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(value.image)?value.image:"";
    return {key:value.key,label,en:label,price,emoji,image,rev:Number.isFinite(Number(value.rev))?Number(value.rev):0,custom:true};
  }
  function availableFoods(settings={}){return [...foods,...(settings.customFoods||[])];}
  function normalize(value={}) {
    const settings={...defaults,...value};
    for(const {key} of foods){const v=Number(settings[key]);settings[key]=Number.isFinite(v)&&v>0?v:defaults[key];}
    settings.rates={...defaultRates,...(settings.rates||{}),TRY:1};
    for(const k of Object.keys(settings.rates)){const n=Number(settings.rates[k]);if(!Number.isFinite(n)||n<=0)delete settings.rates[k];else settings.rates[k]=n;}
    for(const k of ["chickenGrams","beefGrams"])settings[k]=Math.min(250,Math.max(50,Math.round((Number(settings[k])||100)/25)*25));
    settings.cagShis=Math.min(15,Math.max(1,Math.round(Number(settings.cagShis)||2)));
    settings.iskenderPortion=Math.min(2.5,Math.max(0.5,Math.round((Number(settings.iskenderPortion)||1)*2)/2));
    settings.enabled=settings.enabled!==false;settings.lang=settings.lang==="en"?"en":"tr";
    if(!["chicken","beef","both"].includes(settings.mode))settings.mode="both";
    settings.customFoods=Array.isArray(settings.customFoods)?Array.from(new Map(settings.customFoods.map(sanitizeFood).filter(Boolean).slice(0,12).map(f=>[f.key,f])).values()):[];
    const validKeys=new Set(availableFoods(settings).map(f=>f.key));
    settings.selected=Array.isArray(settings.selected)?[...new Set(settings.selected.filter(k=>validKeys.has(k)))]:settings.mode==="both"?["chicken","beef"]:[settings.mode];
    return settings;
  }
  const formatter=new Intl.NumberFormat("tr-TR",{maximumFractionDigits:2}),formatterEn=new Intl.NumberFormat("en-US",{maximumFractionDigits:2});
  const format=(value,lang)=> (lang==="en"?formatterEn:formatter).format(value);
  function convert(price,settings,currency="TRY",alreadyNormalized=false){
    if(!alreadyNormalized)settings=normalize(settings);
    const rate=settings.rates[currency];
    if(!(rate>0))return [];
    return settings.selected.map(key=>availableFoods(settings).find(t=>t.key===key)).filter(Boolean).map(t=>{
      const multiplier=t.custom?1:t.key==="cag"?settings.cagShis:t.key==="iskender"?settings.iskenderPortion:settings[t.key+"Grams"]/100;
      const value=price*rate/((t.custom?t.price:settings[t.key])*multiplier);
      const en=settings.lang==="en";
      const unit=t.custom?"":t.key==="cag"?format(multiplier,settings.lang)+(en?" skewers":" şiş"):t.key==="iskender"?format(multiplier,settings.lang)+(en?" serving":" porsiyon"):format(settings[t.key+"Grams"],settings.lang)+" g";
      const label=(en?t.en:t.label)+(unit?" ("+unit+")":"");
      return {...t,label,unit,multiplier,value,display:value>0&&value<0.005?(settings.lang==="en"?"<0.01":"<0,01"):format(value,settings.lang)};
    });
  }
  // Two original vector döner spits, drawn locally; no external image requests.
  function icon(type,food) {
    const ns="http://www.w3.org/2000/svg";
    const svg=document.createElementNS(ns,"svg");svg.setAttribute("viewBox","0 0 32 32");svg.setAttribute("class","doner-icon");svg.setAttribute("aria-hidden","true");
    const add=(tag,attrs)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);svg.appendChild(n);return n;};
    if(type.startsWith("custom-")){
      const data=sanitizeFood(food)||{emoji:"🍽️",image:""};
      const t=add("text",{x:16,y:24,"text-anchor":"middle","font-size":25});t.textContent=data.emoji;
      if(data.image){const im=add("image",{x:0,y:0,width:32,height:32});im.setAttribute("href",data.image);}
      return svg;
    }
    if(type==="iskender"){
      add("ellipse",{cx:16,cy:20,rx:14,ry:10,fill:"#f4f1e7",stroke:"#9f9a8c","stroke-width":1.3});
      add("ellipse",{cx:16,cy:19,rx:11.3,ry:7.5,fill:"#dca66d"});
      for(const [x,y] of [[8,13],[13,11],[18,12],[9,18],[15,17],[21,17],[13,22],[19,22]]){
        add("rect",{x,y,width:5,height:4,rx:1,fill:"#d48e44",stroke:"#a77637","stroke-width":.5});
      }
      add("path",{d:"M6 12Q10 7 16 11T26 14L24 21Q18 25 12 22L5 18Z",fill:"#b84023"});
      for(const path of ["M8 13q8-5 14 0l-2 3q-7-1-12 2z","M7 18q6-4 14-1l-3 3q-7-1-10 2z","M13 12q5-4 10 1l-2 2q-4-1-8 0z"]){
        add("path",{d:path,fill:"#974926",stroke:"#5c2b19","stroke-width":.6});
      }
      add("ellipse",{cx:24,cy:22,rx:5.2,ry:4,fill:"#fffdf6",stroke:"#d9d5c8","stroke-width":.8});
      add("path",{d:"M5 8q7 0 9-5Q6 2 4 7z",fill:"#57943b",stroke:"#2f642d","stroke-width":.5});
      add("path",{d:"M7 12l4-1M17 19l5-1",stroke:"#f2ba73","stroke-width":1.3,"stroke-linecap":"round"});
      return svg;
    }
    if(type==="cag"){
      add("ellipse",{cx:16,cy:23,rx:14,ry:7,fill:"#eee9dc",stroke:"#a9a08e","stroke-width":1});
      add("path",{d:"M3 25l25-17M5 29l24-16",fill:"none",stroke:"#a8a1a0","stroke-width":1.8,"stroke-linecap":"round"});
      for(const [x,y] of [[7,20],[12,17],[17,14],[22,11],[9,25],[14,22],[19,19],[24,16]]){
        add("path",{d:"M"+x+" "+y+"q-3-2 0-5l4-2q3 0 3 3l-4 4z",fill:"#864326",stroke:"#54291b","stroke-width":.8});
        add("path",{d:"M"+(x+1)+" "+(y-3)+"l3-2",stroke:"#d68b52","stroke-width":1.2,"stroke-linecap":"round"});
        add("path",{d:"M"+(x+2)+" "+(y-1)+"l3-2",stroke:"#4d2c20","stroke-width":.8});
      }
      add("path",{d:"M4 12q8-1 9-5Q5 5 3 10z",fill:"#5f9a45",stroke:"#3b652d","stroke-width":.5});
      add("circle",{cx:24,cy:25,r:2.5,fill:"#db6241"});
      return svg;
    }
    const chicken=type==="chicken", base=chicken?"#F1B95C":"#8B422C", dark=chicken?"#C57D32":"#582719", light=chicken?"#FFE1A0":"#CE8250";
    add("path",{d:"M16 1v29",stroke:"#a29988","stroke-width":2,"stroke-linecap":"round"});
    add("path",{d:"M6 8Q6 4 16 4T26 8L23 24Q22 27 16 27T9 24Z",fill:base,stroke:dark,"stroke-width":1.2});
    add("path",{d:"M7 10Q16 14 25 10M8 14Q16 18 24 14M9 18Q16 22 23 18M10 22Q16 26 22 22",fill:"none",stroke:dark,"stroke-width":1.5,"stroke-linecap":"round"});
    add("path",{d:"M9 8Q16 5 23 8M10 12l3 1M11 16l3 1M12 20l3 1",fill:"none",stroke:light,"stroke-width":1.7,"stroke-linecap":"round"});
    add("path",{d:"M8 29h16",stroke:"#82766a","stroke-width":2,"stroke-linecap":"round"});
    return svg;
  }
  root.DonerMetre={defaults,foods,availableFoods,sanitizeFood,defaultRates,find,number,normalize,convert,formatter,format,currencyHint,icon};
  if(typeof module!=="undefined")module.exports=root.DonerMetre;
})(globalThis);
