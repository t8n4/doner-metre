(()=>{
  "use strict";

  const api=globalThis.chrome||globalThis.browser, sites=globalThis.DonerSites;
  if(!api||!sites||!document.querySelector("main"))return;

  const text={
    tr:{
      title:"Bu siteye özel",enabled:"Bu sitede etkin",mode:"Görünüm",
      auto:"Genel görünümü kullan",hover:"Sadece üzerine gelince",size:"Rozet boyutu",
      small:"Küçük",normal:"Normal",large:"Büyük",reset:"Varsayılana dön",
      note:"Ayarlar yalnızca bu site için geçerli.",inactive:"Bu sayfa desteklenmiyor.",
      saved:"Site ayarı kaydedildi.",fail:"Site ayarı kaydedilemedi.",loading:"Site yükleniyor…"
    },
    en:{
      title:"Site settings",enabled:"Enabled on this site",mode:"Display",
      auto:"Use global display",hover:"Hover only",size:"Badge size",
      small:"Small",normal:"Normal",large:"Large",reset:"Reset to default",
      note:"These settings apply only to this site.",inactive:"This page is not supported.",
      saved:"Site setting saved.",fail:"Couldn’t save site setting.",loading:"Loading site…"
    }
  };
  const panel=document.createElement("details");panel.id="dm-site-settings";panel.className="dm-site-panel";
  const summary=document.createElement("summary");
  const title=document.createElement("strong");
  const domain=document.createElement("span");domain.className="dm-site-domain";
  title.textContent=text.tr.title;domain.textContent=text.tr.loading;
  summary.append(title,domain);panel.append(summary);
  const body=document.createElement("div");body.className="dm-site-body";panel.append(body);
  const note=document.createElement("p");note.className="dm-site-note";body.append(note);
  const controls=document.createElement("div");body.append(controls);
  function row(name,input){
    const label=document.createElement("label");label.className="dm-site-row";label.htmlFor=input.id;
    const caption=document.createElement("span");caption.dataset.siteText=name;
    label.append(caption,input);controls.append(label);return label;
  }
  const enabled=document.createElement("input");enabled.type="checkbox";enabled.id="dm-site-enabled";
  row("enabled",enabled);
  function select(name,list){
    const el=document.createElement("select");el.id="dm-site-"+name;
    for(const value of list){const option=document.createElement("option");option.value=value;option.dataset.siteText=value;el.append(option);}
    row(name,el);return el;
  }
  const mode=select("mode",["auto","hover"]),size=select("size",["small","normal","large"]);
  const actions=document.createElement("div");actions.className="dm-site-actions";
  const reset=document.createElement("button");reset.type="button";reset.className="dm-site-reset";
  const status=document.createElement("span");status.className="dm-site-status";status.setAttribute("role","status");
  actions.append(reset,status);controls.append(actions);
  const main=document.querySelector("main");
  // Outside the general settings form: site controls persist independently.
  main.insertBefore(panel,main.querySelector("form")||main.firstElementChild);

  let hostname="",profiles={},lang="tr",isReady=false,requested=false,revision=0;
  const t=k=>text[lang][k];
  function localize(){
    title.textContent=t("title");domain.textContent=hostname||(!requested?t("loading"):"—");
    domain.title=hostname||"";
    note.textContent=hostname?t("note"):requested?t("inactive"):t("loading");
    controls.hidden=!hostname;
    panel.querySelectorAll("[data-site-text]").forEach(el=>el.textContent=t(el.dataset.siteText));
    reset.textContent=t("reset");
  }
  function render(){
    const settings=sites.profile(profiles,hostname);
    enabled.checked=settings.enabled;mode.value=settings.mode;size.value=settings.size;
    const disabled=!hostname||!isReady;
    enabled.disabled=disabled;
    mode.disabled=size.disabled=disabled||!settings.enabled;
    reset.disabled=disabled||!Object.prototype.hasOwnProperty.call(profiles,hostname);
    localize();
  }
  function save(value){
    if(!hostname)return;
    profiles=sites.update(profiles,hostname,value);
    const seq=++revision;
    render();
    api.storage.local.set({siteProfiles:profiles},()=>{
      if(seq!==revision)return;
      status.textContent=t(api.runtime.lastError?"fail":"saved");
      if(api.runtime.lastError)api.storage.local.get({siteProfiles:{}},s=>{profiles=s.siteProfiles||{};render();});
    });
  }
  controls.addEventListener("change",ev=>{
    if(ev.target===enabled||ev.target===mode||ev.target===size)save({enabled:enabled.checked,mode:mode.value,size:size.value});
  });
  reset.addEventListener("click",()=>save(null));
  document.getElementById("language")?.addEventListener("change",ev=>{
    lang=ev.target.value==="en"?"en":"tr";status.textContent="";localize();
  });
  api.storage.local.get({siteProfiles:{},lang:"tr"},s=>{
    profiles=s.siteProfiles||{};lang=s.lang==="en"?"en":"tr";isReady=true;render();
  });
  api.storage.onChanged.addListener((changes,area)=>{
    if(area!=="local")return;
    if(changes.siteProfiles)profiles=changes.siteProfiles.newValue||{};
    if(changes.lang)lang=changes.lang.newValue==="en"?"en":"tr";
    render();
  });
  // activeTab is sufficient when this popup is opened from the browser action.
  // No broad tabs permission or browsing history is needed.
  api.tabs.query({active:true,currentWindow:true},tabs=>{
    const error=api.runtime.lastError;
    hostname=error?"":sites.host(tabs?.[0]?.url||"");
    requested=true;render();
  });
  render();
})();
