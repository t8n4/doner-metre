"use strict";
const api=globalThis.chrome||globalThis.browser;
const ALARM="doner-rates";
const DEFAULTS={autoRates:true,intervalMinutes:3,rateChecked:0,rateDate:"",rates:{TRY:1,USD:51.417,EUR:55.051,GBP:65.776},sourceCache:{},rateHealth:[]};
const sources=[
  {id:"frankfurter",name:"Frankfurter",url:"https://api.frankfurter.dev/v2/rates?base=TRY",parse(raw){const rows=Array.isArray(raw)?raw:[];const rates={};let date="";for(const r of rows)if(r.base==="TRY"&&Number.isFinite(r.rate)&&r.rate>0){rates[r.quote]=1/r.rate;if(r.date>date)date=r.date;}return {rates,date};}},
  {id:"floatrates",name:"FloatRates",url:"https://www.floatrates.com/daily/try.json",parse(raw){const rates={};let date="";for(const [k,r] of Object.entries(raw||{}))if(Number(r.rate)>0){rates[k.toUpperCase()]=1/Number(r.rate);const d=new Date(r.date);if(Number.isFinite(+d)&&d.toISOString().slice(0,10)>date)date=d.toISOString().slice(0,10);}return {rates,date};}},
  {id:"currencyapi",name:"Currency API",url:"https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/try.json",parse(raw){const rates={};for(const [k,v] of Object.entries(raw.try||{}))if(/^[a-z]{3}$/i.test(k)&&Number(v)>0)rates[k.toUpperCase()]=1/Number(v);return {rates,date:raw.date||""};}}
];
const allowed=new Set(("TRY USD EUR GBP CAD AUD NZD CHF JPY CNY HKD SGD SEK NOK DKK PLN RUB INR KRW BRL MXN SAR AED ZAR HUF CZK RON BGN IDR THB MYR PHP VND TWD ILS EGP UAH ARS CLP COP PEN KZT PKR").split(" "));
let inFlight=null;
const period=v=>Math.max(3,Math.min(1440,Math.round(Number(v)||3)));
function clean(result){const rates={};for(const [k,v] of Object.entries(result.rates||{}))if(allowed.has(k)&&Number.isFinite(v)&&v>0)rates[k]=v;if(!rates.USD||!rates.EUR)throw Error("Eksik kur verisi");return {rates,date:String(result.date||"").slice(0,10)};}
async function request(source,cached,force){
  const now=Date.now();
  if(!force&&cached?.retryAfter>now)return {...cached,ok:false,status:"Bekletiliyor"};
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),7000);
  try{
    const res=await fetch(source.url,{credentials:"omit",cache:"no-cache",signal:controller.signal});
    if(!res.ok){const e=Error("HTTP "+res.status);e.retry=res.status===429?Math.max(20*60000,Number(res.headers.get("Retry-After")||0)*1000):60000;throw e;}
    const result=clean(source.parse(await res.json()));
    return {...result,ok:true,status:"Bağlı",checked:now,retryAfter:0};
  }catch(e){return {...(cached||{}),ok:false,status:e.name==="AbortError"?"Zaman aşımı":String(e.message||"Bağlantı hatası").slice(0,60),checked:cached?.checked||0,retryAfter:now+(e.retry||60000)};}
  finally{clearTimeout(timeout);}
}
function median(values){const sorted=values.filter(x=>Number.isFinite(x)&&x>0).sort((a,b)=>a-b);const i=Math.floor(sorted.length/2);return sorted.length%2?sorted[i]:(sorted[i-1]+sorted[i])/2;}
async function refresh(force=false){
  if(inFlight)return inFlight;
  inFlight=(async()=>{
    const before=await api.storage.local.get(DEFAULTS);
    if(!force&&!before.autoRates)return {ok:false,reason:"Otomatik kapalı"};
    if(!force&&Date.now()-before.rateChecked<period(before.intervalMinutes)*60000-15000)return {ok:true,cached:true};
    if(force&&Date.now()-before.rateChecked<10000)return {ok:true,cached:true};
    const attempts=await Promise.all(sources.map(s=>request(s,before.sourceCache[s.id],force)));
    const now=Date.now(),sourceCache={},rateHealth=[];
    sources.forEach((s,i)=>{sourceCache[s.id]=attempts[i];rateHealth.push({name:s.name,ok:attempts[i].ok,date:attempts[i].date||"",status:attempts[i].status});});
    const good=attempts.filter(a=>a.ok),usable=attempts.filter(a=>a.rates&&now-a.checked<36*3600000);
    const latest=await api.storage.local.get(DEFAULTS);
    const updates={sourceCache,rateHealth,rateChecked:now};
    if((latest.autoRates||force)&&good.length){
      const next={...latest.rates,TRY:1};
      for(const code of allowed){
        if(code==="TRY")continue;
        const available=usable.map(s=>s.rates?.[code]).filter(v=>Number.isFinite(v)&&v>0);
        if(available.length)next[code]=Number(median(available).toPrecision(8));
      }
      const date=usable.map(s=>s.date).filter(Boolean).sort().pop()||latest.rateDate;
      if(JSON.stringify(next)!==JSON.stringify(latest.rates))updates.rates=next;
      if(date!==latest.rateDate)updates.rateDate=date;
    }
    await api.storage.local.set(updates);
    return {ok:good.length>0,count:good.length,total:sources.length,reason:good.length?"":"Kaynaklara ulaşılamadı"};
  })();
  try{return await inFlight;}finally{inFlight=null;}
}
async function configure(force=false){
  const s=await api.storage.local.get(DEFAULTS);
  await api.alarms.clear(ALARM);
  if(s.autoRates){api.alarms.create(ALARM,{periodInMinutes:period(s.intervalMinutes)});await refresh(force);}
}
async function migrateFood(){
  const data=await api.storage.local.get(["foodPriceVersion","chicken","beef","selected","mode"]);
  if(data.foodPriceVersion===1)return;
  const updates={foodPriceVersion:1};
  if(data.chicken===100)updates.chicken=200;
  if(data.beef===180)updates.beef=350;
  if(!Array.isArray(data.selected))updates.selected=data.mode==="chicken"?["chicken"]:data.mode==="beef"?["beef"]:["chicken","beef"];
  await api.storage.local.set(updates);
}
async function migratePortions(){
  const d=await api.storage.local.get(["cag","cagUnitVersion"]);
  if(d.cagUnitVersion===1)return;
  const updates={cagUnitVersion:1};
  if(Number(d.cag)>0)updates.cag=Number(d.cag)/2;
  await api.storage.local.set(updates);
}
api.runtime.onInstalled.addListener(()=>migrateFood().then(migratePortions).then(()=>configure(true)).catch(()=>{}));
api.runtime.onStartup.addListener(()=>configure().catch(()=>{}));
api.alarms.onAlarm.addListener(a=>{if(a.name===ALARM)refresh().catch(()=>{});});
api.storage.onChanged.addListener((c,a)=>{if(a==="local"&&(c.autoRates||c.intervalMinutes))configure().catch(()=>{});});
api.runtime.onMessage.addListener((m,sender,reply)=>{
  if(m?.type!=="doner-refresh-rates"||sender.id!==api.runtime.id)return false;
  refresh(true).then(reply,e=>reply({ok:false,reason:String(e.message||e)}));return true;
});

// Firefox loads actions.js as a separate background script.
if(typeof importScripts==="function")importScripts("actions.js");
