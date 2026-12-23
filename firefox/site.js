(function(root){
  "use strict";

  const DEFAULT=Object.freeze({enabled:true,mode:"auto",size:"normal"});

  // Exact host scope (no parent-domain inheritance). Treat www and bare hosts
  // as the same site while keeping other subdomains separate.
  function host(url){
    try{
      if(typeof url!=="string")return "";
      const parsed=new URL(url);
      if(parsed.protocol!=="https:"&&parsed.protocol!=="http:")return "";
      const name=parsed.hostname.toLowerCase().replace(/\.$/,"").replace(/^www\./,"");
      if(!name||["__proto__","constructor","prototype"].includes(name))return "";
      return name;
    }catch{return "";}
  }

  function key(hostname){
    if(typeof hostname!=="string"||!hostname.trim())return "";
    const value=hostname.trim();
    if(/^https?:\/\//i.test(value))return host(value);
    if(/[\/\\?#@\s]/.test(value))return "";
    return host("https://"+value);
  }

  function sanitize(value){
    if(!value||typeof value!=="object"||Array.isArray(value))return {...DEFAULT};
    return {
      enabled:value.enabled!==false,
      mode:value.mode==="hover"?"hover":"auto",
      size:["small","normal","large"].includes(value.size)?value.size:"normal"
    };
  }

  function profile(profiles,hostname){
    const name=key(hostname);
    const own=profiles&&typeof profiles==="object"&&!Array.isArray(profiles)&&name&&Object.prototype.hasOwnProperty.call(profiles,name);
    return sanitize(own?profiles[name]:null);
  }

  function update(profiles,hostname,value){
    const name=key(hostname);
    const next={};
    if(profiles&&typeof profiles==="object"&&!Array.isArray(profiles)){
      for(const [oldKey,oldValue] of Object.entries(profiles)){
        const safe=key(oldKey);
        if(safe)next[safe]=sanitize(oldValue);
      }
    }
    if(!name)return next;
    if(value===null)delete next[name];
    else{
      const cleaned=sanitize(value);
      if(cleaned.enabled===DEFAULT.enabled&&cleaned.mode===DEFAULT.mode&&cleaned.size===DEFAULT.size)delete next[name];
      else next[name]=cleaned;
    }
    return next;
  }

  function globalMode(settings){
    const requested=settings?.displayMode;
    return ["under","hover","replace"].includes(requested)?requested:settings?.donerMode===true?"replace":"under";
  }
  // The existing per-site auto profile means follow the global choice.
  // Explicit per-site hover-only is a protective override.
  function displayMode(settings,site){
    return site?.mode==="hover"?"hover":globalMode(settings);
  }

  const methods={DEFAULT,host,profile,update,globalMode,displayMode};
  root.DonerSites=methods;
  if(typeof module!=="undefined"&&module.exports)module.exports=methods;
})(globalThis);
