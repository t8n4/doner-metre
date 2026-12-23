((root)=>{
  "use strict";
  const D=root.DonerMetre||((typeof require==="function")?require("./price.js"):null);
  if(!D)return;
  const KEY="basketItems",MAX_ITEMS=200;
  function clean(item){
    if(!item||item.price===null||item.price===undefined||item.price===""||typeof item.id!=="string"||!item.id||item.id.length>100)return null;
    const price=Number(item.price),quantity=Number(item.quantity),currency=String(item.currency||"").toUpperCase();
    if(!Number.isFinite(price)||price<0||price>1e12||!Number.isInteger(quantity)||quantity<1||quantity>999||! /^[A-Z]{3}$/.test(currency))return null;
    return {id:item.id,name:String(item.name||"").trim().slice(0,100),price,currency,quantity};
  }
  function normalize(list){
    return Array.isArray(list)?[...new Map(list.map(clean).filter(Boolean).map(item=>[item.id,item])).values()].slice(0,MAX_ITEMS):[];
  }
  function create({name,price,currency,quantity,id}){
    return clean({id:id||(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)),name,price,currency,quantity});
  }
  function total(items,settings){
    const list=normalize(items),s=D.normalize(settings);
    const byCurrency={},unknown=[],lines=[];let knownTRY=0,units=0;
    for(const item of list){
      const subtotal=item.price*item.quantity,rate=s.rates[item.currency];
      units+=item.quantity;byCurrency[item.currency]=(byCurrency[item.currency]||0)+subtotal;
      const tl=rate>0&&Number.isFinite(subtotal*rate)&&Number.isFinite(knownTRY+subtotal*rate)?subtotal*rate:null;
      if(tl===null)unknown.push(item.id);else knownTRY+=tl;
      lines.push({...item,subtotal,tl});
    }
    const complete=unknown.length===0;
    return {count:list.length,units,lines,byCurrency,unknown,knownTRY,complete,equivalents:complete?D.convert(knownTRY,s,"TRY",true).filter(p=>Number.isFinite(p.value)):[]};
  }
  function selection(text){
    text=String(text||"").slice(0,512);
    const hits=D.find(text);
    if(hits.length)return {price:hits[0].value,currency:hits[0].currency,kind:hits.length>1?"multiple":"price"};
    const number=text.match(/\d(?:[\d.,\u00a0\u202f ]*\d)?/u);
    const n=number?D.number(number[0]):null;
    return n!==null?{price:n,currency:"TRY",kind:"assumed"}:{price:null,currency:"TRY",kind:"missing"};
  }
  let queue=Promise.resolve();
  function mutate(api,operation){
    const next=queue.catch(()=>{}).then(()=>new Promise((resolve,reject)=>{
      api.storage.local.get({[KEY]:[]},data=>{
        if(api.runtime.lastError){reject(Error(api.runtime.lastError.message||"Storage read failed"));return;}
        let result;
        try{result=operation(normalize(data[KEY]));}catch(error){reject(error);return;}
        api.storage.local.set({[KEY]:normalize(result)},()=>{
          if(api.runtime.lastError)reject(Error(api.runtime.lastError.message||"Storage write failed"));
          else resolve(normalize(result));
        });
      });
    }));
    queue=next;return next;
  }
  function add(api,item){
    const valid=create(item);
    if(!valid)return Promise.reject(Error("Invalid basket item"));
    return mutate(api,list=>{
      if(list.length>=MAX_ITEMS)throw Error("Basket full");
      return list.concat(valid);
    });
  }
  function update(api,item){
    const valid=create(item);
    if(!valid)return Promise.reject(Error("Invalid basket item"));
    return mutate(api,list=>{
      if(!list.some(x=>x.id===valid.id))throw Error("Item no longer exists");
      return list.map(x=>x.id===valid.id?valid:x);
    });
  }
  function remove(api,id){return mutate(api,list=>list.filter(x=>x.id!==id));}
  function clear(api){return mutate(api,()=>[]);}
  const result={KEY,MAX_ITEMS,clean,normalize,create,total,selection,add,update,remove,clear};
  root.DonerBasket=result;
  if(typeof module!=="undefined")module.exports=result;
})(globalThis);
