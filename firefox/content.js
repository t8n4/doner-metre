(() => {
  "use strict";
  const api=globalThis.chrome||globalThis.browser;
  const {find,convert,normalize,defaults,currencyHint,icon}=globalThis.DonerMetre;
  const MARK="[data-doner-metre]";
  const siteFor=cfg=>globalThis.DonerSites.profile(cfg.siteProfiles,location.hostname);
  const EXCLUDE="script,style,noscript,textarea,input,select,option,button,code,pre,svg,canvas,[contenteditable]:not([contenteditable='false']),[role='textbox'],[hidden],.discount_aria_label,.sr-only,.visually-hidden,.screen-reader-text,"+MARK;
  const isSteam=location.hostname==="steampowered.com"||location.hostname.endsWith(".steampowered.com");
  const oldPrice=/(?:^|[-_\s])(?:(?:old|original|compare|crossed|strike|was|before|rrp|msrp|previous)[-_\s]?price|price[-_\s]?(?:old|original|compare|crossed|strike|was|before|rrp|msrp|previous)|strikethrough|compareatprice|discount[-_]?amount|savings[-_]?amount|you[-_]?save)(?:[-_\s]|$)/i;
  function obsolete(el){
    for(let p=el,i=0;p&&p!==document.body&&i<7;p=p.parentElement,i++){
      if(p.matches("del,s,strike")||oldPrice.test(p.getAttribute("class")||"")||oldPrice.test(p.getAttribute("id")||"")||oldPrice.test(p.getAttribute("data-testid")||""))return true;
      if(getComputedStyle(p).textDecorationLine.includes("line-through"))return true;
    }return false;
  }
  let settings=normalize(defaults),ready=false,job=null,scheduled=false,debounce=null,needsFull=false,paintDirty=false,repaintIterator=null;
  let site=siteFor(settings);
  const active=()=>settings.enabled&&site.enabled;
  const currentDisplay=()=>globalThis.DonerSites.displayMode(settings,site);
  const tags=new Map(),dirty=new Set();
  const replacedPrices=new Set(),MODE_MARK="data-doner-metre-replaced";let modeRevision=0;
  // All rendered indicators live outside the site's content tree, with zero layout footprint.
  const portal=document.createElement("div");portal.setAttribute("data-doner-metre-portal","");
  portal.style.cssText="all:initial!important;position:fixed!important;inset:0 auto auto 0!important;width:0!important;height:0!important;overflow:visible!important;pointer-events:none!important;z-index:2147483645!important;";
  document.documentElement.appendChild(portal);
  const hostStyle="all:initial!important;position:fixed!important;display:block!important;visibility:hidden!important;left:0!important;top:0!important;width:max-content!important;max-width:calc(100vw - 8px)!important;pointer-events:none!important;z-index:2147483645!important;";
  const visible=new Set();let layoutTimer=null,hoverEl=null,hoverCard=null;
  const setVisible=(tag,on)=>tag.style.setProperty("visibility",on?"visible":"hidden","important");
  const move=(tag,x,y)=>{tag.style.setProperty("left",Math.round(x)+"px","important");tag.style.setProperty("top",Math.round(y)+"px","important");};
  function removeTag(el){const t=tags.get(el);if(!t)return;restorePrice(el,t);t.replacement?.remove();t.tag.remove();tags.delete(el);intersection.unobserve(el);visible.delete(el);if(hoverEl===el){hoverEl=null;hideHover();}}
  function priceRect(el){
    const range=document.createRange();range.selectNodeContents(el);
    const rects=[...range.getClientRects()].filter(r=>r.width>1&&r.height>1);
    return rects.length?rects[rects.length-1]:el.getBoundingClientRect();
  }
  function restorePrice(el,t=tags.get(el)){
    if(replacedPrices.delete(el)&&el.getAttribute(MODE_MARK)==="1")el.removeAttribute(MODE_MARK);
    if(t?.replacement)setVisible(t.replacement,false);
  }
  function restoreAllPrices(){for(const el of replacedPrices)restorePrice(el);}
  function canReplace(el,t,r){
    if(currentDisplay()!=="replace"||t.isOld||t.hits.length!==1||t.modeRevision!==modeRevision||el.hasAttribute(MODE_MARK))return false;
    // A price that is nested, straddles lines, or includes other text is never
    // concealed. The original site DOM and all inline style values remain intact.
    if(el.children.length||!["SPAN","DIV","P","STRONG","B","EM","SMALL","H1","H2","H3","H4","H5","H6","LABEL","TD"].includes(el.tagName))return false;
    const label=compactText(el),hits=find(label);
    if(!exact(label)||hits.length!==1||hits[0].value!==t.hits[0].value||hits[0].currency!==t.hits[0].currency)return false;
    if(el.closest("form,button,input,select,textarea,header,nav,footer,[role='button'],[role='dialog'],[role='alertdialog'],[role='alert'],[aria-pressed],[contenteditable]"))return false;
    const sensitive=/(?:checkout|basket|cart|payment|wallet|balance|billing|invoice|banking|account|order[-_\s]?summary|subtotal|grand[-_\s]?total|amount[-_\s]?due|shipping|tax|installment|taksit|ödeme|odeme|sepet|bakiye|hesap|fatura|kargo)/i;
    if(sensitive.test(location.pathname))return false;
    for(let p=el,i=0;p&&p!==document.body&&i<9;p=p.parentElement,i++){
      if(sensitive.test([p.getAttribute("id"),p.getAttribute("class"),p.getAttribute("data-testid"),p.getAttribute("aria-label"),p.getAttribute("href")].filter(Boolean).join(" ")))return false;
    }
    const css=getComputedStyle(el),range=document.createRange();range.selectNodeContents(el);
    const rects=[...range.getClientRects()].filter(q=>q.width>1&&q.height>1);
    if(rects.length!==1||css.visibility!=="visible"||css.opacity==="0"||css.textDecorationLine!=="none"||css.color==="rgba(0, 0, 0, 0)"||css.webkitTextFillColor==="rgba(0, 0, 0, 0)")return false;
    if(r.left<2||r.top<2||r.right>innerWidth-2||r.bottom>innerHeight-2)return false;
    // Confirm all points are actually visible and not covered by site UI.
    for(const [x,y] of [[r.left+1,r.top+1],[r.right-1,r.bottom-1],[(r.left+r.right)/2,(r.top+r.bottom)/2]]){
      const hit=document.elementFromPoint(x,y);if(!hit||!(hit===el||hit.contains(el)||el.contains(hit)))return false;
    }
    return true;
  }
  function replacementTag(t,el,r){
    let tag=t.replacement;
    if(!tag){
      tag=document.createElement("span");tag.dataset.donerMetreReplacement="1";tag.style.cssText=hostStyle+"font-size:0!important;line-height:0!important;";
      tag.setAttribute("aria-hidden","true");tag.attachShadow({mode:"open"});portal.append(tag);t.replacement=tag;
      const style=document.createElement("style");
      style.textContent=":host{all:initial}.row{box-sizing:border-box;display:flex;gap:3px;align-items:center;white-space:nowrap;font:600 12px/1 system-ui,sans-serif;padding:0;border:0;background:transparent;color:inherit;overflow:visible}.part{display:inline-flex;gap:2px;align-items:center;font:inherit;color:inherit;white-space:nowrap}.part svg,.part img,.part .doner-icon{display:block;width:14px;height:14px;flex:none}.part .doner-emoji{font-size:inherit;line-height:1}";
      tag.shadowRoot.append(style);
    }
    const css=getComputedStyle(el),row=t.tag.shadowRoot.querySelector(".row").cloneNode(true),px=Math.max(10,Math.min(site.size==="large"?20:site.size==="small"?12:15,Math.floor(parseFloat(css.fontSize)||12),Math.floor(r.height)-2));
    row.style.fontSize=px+"px";row.style.fontWeight=css.fontWeight;row.style.color=css.color;
    for(const iconEl of row.querySelectorAll("svg,img")){iconEl.style.width=(px+2)+"px";iconEl.style.height=(px+2)+"px";}
    tag.shadowRoot.querySelector(".row")?.remove();tag.shadowRoot.append(row);
    return [tag,row];
  }
  function tryReplace(el,t,r,occupied){
    if(!canReplace(el,t,r))return false;
    const [tag,row]=replacementTag(t,el,r);
    let w=tag.offsetWidth,h=tag.offsetHeight;
    // Prefer showing every selected food. If cramped, use the first selected
    // food; the hover card shows all equivalents and the unaltered real amount.
    if(w>r.width||h>r.height){
      for(const child of [...row.children].slice(1))child.remove();
      w=tag.offsetWidth;h=tag.offsetHeight;
    }
    if(w>r.width||h>r.height){
      // Tiny real product cards often have a 14–16px text box. Shrink the
      // compact first-food indicator down to a readable 10px if required.
      for(let px=parseInt(row.style.fontSize,10)-1;px>=10&&(w>r.width||h>r.height);px--){
        row.style.fontSize=px+"px";for(const iconEl of row.querySelectorAll("svg,img")){iconEl.style.width=px+"px";iconEl.style.height=px+"px";}
        w=tag.offsetWidth;h=tag.offsetHeight;
      }
    }
    if(!w||!h||w>r.width||h>r.height)return false;
    const x=Math.round(r.left),y=Math.round(r.top+(r.height-h)/2),box={left:x,right:x+w,top:y,bottom:y+h};
    if(occupied.some(b=>intersects(b,box)))return false;
    move(tag,x,y);setVisible(tag,true);
    el.setAttribute(MODE_MARK,"1");replacedPrices.add(el);
    // If a page's own !important styles override ours, do not cover its price.
    if(getComputedStyle(el).webkitTextFillColor!=="rgba(0, 0, 0, 0)"||getComputedStyle(el).textShadow!=="none"){
      restorePrice(el,t);return false;
    }
    occupied.push(box);
    return true;
  }
  const intersects=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  function freeSpace(el,x,y,w,h){
    if(x<2||y<2||x+w>innerWidth-2||y+h>innerHeight-2)return false;
    const box={left:x,right:x+w,top:y,bottom:y+h};
    // Only place a persistent badge over an ancestor's own empty background, never above a sibling/control.
    for(const [px,py] of [[x+1,y+1],[x+w-1,y+1],[x+1,y+h-1],[x+w-1,y+h-1],[x+w/2,y+h/2]]){
      const hit=document.elementFromPoint(px,py);
      if(!hit||!(hit===el||hit.contains(el)))return false;
      if(hit.matches("button, input,select,textarea,[role=button]")&&hit!==el)return false;
      let checked=0;for(const n of hit.childNodes){
        if(++checked>80)return false;
        if(n.nodeType!==3||!n.data.trim())continue;
        const r=document.createRange();r.selectNodeContents(n);
        if([...r.getClientRects()].some(q=>intersects(q,box)))return false;
      }
    }
    return true;
  }
  function requestLayout(){if(layoutTimer!==null||document.hidden||!active())return;layoutTimer=setTimeout(()=>{layoutTimer=null;requestAnimationFrame(layout);},65);}
  function layout(){
    restoreAllPrices();
    if(document.hidden||!active())return;
    const occupied=[],display=currentDisplay();
    for(const el of visible){
      const t=tags.get(el);if(!t||!el.isConnected)continue;
      setVisible(t.tag,false);
      if(t.isOld||display==="hover")continue;
      const r=priceRect(el);
      if(r.right<0||r.left>innerWidth||r.bottom<0||r.top>innerHeight)continue;
      const hit=document.elementFromPoint(Math.max(1,Math.min(innerWidth-1,(r.left+r.right)/2)),Math.max(1,Math.min(innerHeight-1,(r.top+r.bottom)/2)));
      if(!hit||!(hit===el||el.contains(hit)||hit.contains(el)))continue;
      if(display==="replace"){tryReplace(el,t,r,occupied);continue;}
      if(el===hoverEl)continue;
      const w=t.tag.offsetWidth,h=t.tag.offsetHeight,row=t.tag.shadowRoot.querySelector(".row");if(!w||!h||row.scrollWidth>row.clientWidth+1)continue;
      // Normal display is strictly below the original price; if no existing
      // space is safe, the original remains and its hover card provides details.
      const candidates=[[r.left,r.bottom+2],[r.right-w,r.bottom+2],[(r.left+r.right-w)/2,r.bottom+2]];
      for(const [x,y] of candidates){
        const b={left:x,right:x+w,top:y,bottom:y+h};
        if(!occupied.some(a=>intersects(a,b))&&freeSpace(el,x,y,w,h)){
          move(t.tag,x,y);setVisible(t.tag,true);occupied.push(b);break;
        }
      }
    }
    if(hoverEl)renderHover(hoverEl);
  }
  const intersection=new IntersectionObserver(entries=>{
    for(const e of entries){const t=tags.get(e.target);if(!t)continue;if(e.isIntersecting)visible.add(e.target);else{visible.delete(e.target);restorePrice(e.target,t);setVisible(t.tag,false);}}
    requestLayout();
  });
  const hideHover=()=>{if(hoverCard)setVisible(hoverCard,false);};
  function comparison(el,t){
    for(let p=el.parentElement,i=0;p&&p!==document.body&&i<3;p=p.parentElement,i++){
      const nearby=[];for(const e of visible){if(!p.contains(e))continue;const other=tags.get(e);if(other&&other.hits[0].currency===t.hits[0].currency)nearby.push([e,other]);}
      if(nearby.length!==2)continue;
      const other=nearby.find(([e,o])=>e!==el&&o.isOld!==t.isOld);if(!other)continue;
      const r=priceRect(el),q=priceRect(other[0]);
      if(Math.abs(r.top-q.top)<85)return t.isOld?[t,other[1]]:[other[1],t];
    }
    return [t];
  }
  function renderHover(el){
    const t=tags.get(el);if(!t||!el.isConnected||!active()||!visible.has(el)){hideHover();return;}
    if(!hoverCard){hoverCard=document.createElement("span");hoverCard.dataset.donerMetreHover="1";hoverCard.style.cssText=hostStyle;hoverCard.attachShadow({mode:"open"});portal.append(hoverCard);}
    const pair=comparison(el,t),isReplaced=replacedPrices.has(el),signature=String(isReplaced)+"|"+pair.map(x=>x.signature).join("|");
    if(hoverCard.dataset.signature!==signature){
      hoverCard.dataset.signature=signature;const sr=hoverCard.shadowRoot;const base=t.tag.shadowRoot.querySelector("style").cloneNode(true);
      const style=document.createElement("style");style.textContent=".panel{display:grid;gap:3px;padding:4px;background:#fffdf8;border:1px solid #d9d6cf;border-radius:5px;box-shadow:0 3px 12px #0003;color:#332b21;font:600 12px system-ui}.line{display:flex;align-items:center;gap:5px}.line .row{padding:0;border:0;font-size:"+(site.size==="large"?17:site.size==="small"?12:14)+"px;flex-wrap:wrap;white-space:normal;overflow:visible}.line{min-width:0}.panel{max-width:min(520px,calc(100vw - 10px))}.line svg{width:"+(site.size==="large"?24:site.size==="small"?17:20)+"px;height:"+(site.size==="large"?24:site.size==="small"?17:20)+"px}.caption{min-width:38px}@media(prefers-color-scheme:dark){.panel{background:#252525;color:#f5f1e7;border-color:#4b4b4b}}";
      const panel=document.createElement("div");panel.className="panel";
      if(isReplaced){const real=document.createElement("div");real.className="dm-real-price";real.textContent=(settings.lang==="en"?"Original price: ":"Gerçek fiyat: ")+t.hits[0].text;panel.append(real);}
      for(const o of pair){const line=document.createElement("div");line.className="line";
        if(pair.length===2){const label=document.createElement("span");label.className="caption";label.textContent=o.isOld?(settings.lang==="en"?"Before":"Önce"):(settings.lang==="en"?"Now":"Şimdi");line.append(label);}
        line.append(o.tag.shadowRoot.querySelector(".row").cloneNode(true));panel.append(line);}
      sr.replaceChildren(base,style,panel);
    }
    const r=priceRect(el),w=hoverCard.offsetWidth,h=hoverCard.offsetHeight;
    move(hoverCard,Math.max(2,Math.min(innerWidth-w-2,r.left)),r.bottom+h+4<innerHeight?r.bottom+3:Math.max(2,r.top-h-3));
    setVisible(hoverCard,true);
  }
  document.addEventListener("pointerover",e=>{
    if(!active())return;
    let el=e.target;while(el&&el!==document.body&&!tags.has(el))el=el.parentElement;
    if(!tags.has(el))el=null;
    if(el===hoverEl)return;hoverEl=el;hideHover();requestLayout();
  },{passive:true});
  document.addEventListener("pointerout",e=>{if(hoverEl&&(!e.relatedTarget||!(e.relatedTarget instanceof Node)||!hoverEl.contains(e.relatedTarget))){hoverEl=null;hideHover();requestLayout();}},{passive:true});
  window.addEventListener("scroll",()=>{restoreAllPrices();requestLayout();},{passive:true,capture:true});
  window.addEventListener("resize",()=>{restoreAllPrices();requestLayout();},{passive:true});
  window.addEventListener("pagehide",restoreAllPrices);
  document.addEventListener("load",requestLayout,true);
  function own(n){return n?.nodeType===1?(n.matches(MARK)||!!n.closest(MARK)):!!n?.parentElement?.closest(MARK);}
  function valid(el){
    if(!el||!el.isConnected||el.closest(EXCLUDE))return false;
    const r=el.getBoundingClientRect();if(r.width<=1||r.height<=1)return false;
    const s=getComputedStyle(el);
    return s.display!=="none"&&s.visibility!=="hidden"&&s.visibility!=="collapse"&&(!s.clip||s.clip==="auto")&&(!s.clipPath||s.clipPath==="none"||!/inset\(50%/.test(s.clipPath));
  }
  function compactText(el){
    if(!el)return "";
    let text="",count=0;
    const stack=[el];
    while(stack.length){
      const n=stack.pop();if(++count>50||text.length>60)return "";
      if(n.nodeType===3)text+=n.data;
      else if(n.nodeType===1&&!n.matches(MARK)){for(let c=n.lastChild;c;c=c.previousSibling)stack.push(c);}
    }
    return text.trim();
  }
  function exact(text){const hits=find(text);return hits.length===1&&!text.replace(hits[0].text,"").replace(/[\s:()]/g,"");}
  function inspect(node,map,scope){
    if(!node.data||!currencyHint.test(node.data)||(!/\d/.test(node.data)&&node.data.trim().length>4))return;
    const el=node.parentElement;if(!valid(el))return;
    const hits=find(node.data);
    let parent=el,best=null;
    for(let i=0;i<3&&parent&&parent!==document.body;i++,parent=parent.parentElement){
      if(parent.closest(EXCLUDE))break;
      const label=compactText(parent);
      if(label&&exact(label)&&valid(parent)){
        const combined=find(label);
        if(!hits.length||(parent!==el&&(combined[0].value!==hits[0].value||combined[0].currency!==hits[0].currency))) {best=[parent,combined];break;}
      }
    }
    if(best){if(!map.has(best[0]))map.set(...best);}
    else if(hits.length){
      const filtered=hits.filter(h=>!/(?:save|saving|tasarruf|indirim tutarı)\s*[:=]?\s*$/i.test(node.data.slice(0,h.index)));
      if(filtered.length!==1)return;
      if(!map.has(el))map.set(el,[]);map.get(el).push(...filtered);
    }
  }
  function paint(el,hits){
    if(!el.isConnected||!active())return;
    const converted=hits.map(h=>({hit:h,parts:convert(h.value,settings,h.currency,true)})).filter(x=>x.parts.length);
    const old=tags.get(el);
    if(converted.length!==1){removeTag(el);return;}
    const isOld=obsolete(el);
    const signature=String(isOld)+site.size+JSON.stringify(converted.map(({hit,parts})=>[hit.text,hit.currency,parts.map(p=>[p.key,p.display,p.label,p.emoji,p.rev])]));
    const title=hits.some(h=>h.currency!=="TRY")?(settings.rateDate?(settings.lang==="en"?"Reference rate: ":"Yaklaşık kur: ")+settings.rateDate:(settings.lang==="en"?"Estimated initial rate":"Yaklaşık başlangıç kuru")):(settings.lang==="en"?"Döner Meter":"Döner Metre");
    if(old?.signature===signature&&old.tag.isConnected){old.hits=hits;if(old.modeRevision!==modeRevision){old.modeRevision=modeRevision;requestLayout();}return;}
    if(old){restorePrice(el,old);old.replacement?.remove();}
    const tag=old?.tag||document.createElement("span");tag.className="doner-metre-tag";tag.dataset.donerMetre="1";tag.dataset.price=hits[0].text;tag.dataset.old=String(isOld);
    if(!old){
      tag.style.cssText=hostStyle;
      tag.attachShadow({mode:"open"});
    }
    const shadow=tag.shadowRoot;
    const css=document.createElement("style");
    css.textContent=`
      :host{all:initial}
      .row{box-sizing:border-box;display:inline-flex;align-items:center;gap:5px;padding:1px 4px;border:1px solid #d9d6cf;border-radius:4px;background:#fffdf8;color:#332b21;font:600 ${site.size==="large"?15:site.size==="small"?10:12}px/1.25 system-ui,sans-serif;white-space:nowrap;max-width:100%;overflow:hidden;vertical-align:middle}
      .part{display:inline-flex;gap:2px;align-items:center;font:inherit;color:inherit;white-space:nowrap}
      svg{display:block;width:${site.size==="large"?21:site.size==="small"?14:17}px;height:${site.size==="large"?21:site.size==="small"?14:17}px;flex:none}
      @media(prefers-color-scheme:dark){.row{background:#252525;border-color:#4b4b4b;color:#f5f1e7}}
    `;
    const row=document.createElement("span");row.className="row";
    const descriptions=converted.flatMap(x=>x.parts.map(p=>p.display+" "+p.label));
    tag.title=descriptions.join(" · ")+" | "+title;tag.setAttribute("aria-label",descriptions.join(", "));
    const compact=converted.length===1?converted[0].parts:[];
    if(!compact.length){removeTag(el);return;}
    for(const p of compact){
      const part=document.createElement("span");part.className="part";part.title=p.label;
      part.append(icon(p.key,p),document.createTextNode(p.display));
      row.append(part);
    }
    shadow.replaceChildren(css,row);
    if(!tag.isConnected)portal.appendChild(tag);
    tags.set(el,{tag,hits,signature,isOld,modeRevision});
    if(!old)intersection.observe(el);
    requestLayout();
  }
  function finish(j){
    if(!j.root.isConnected){j.paints=[];j.index=0;return;}
    for(const [el,hits] of j.map){
      for(let p=el.parentElement,i=0;p&&i<3;p=p.parentElement,i++){
        const a=j.map.get(p);
        if(a&&a.length===1&&hits.length===1&&a[0].value===hits[0].value&&a[0].currency===hits[0].currency&&exact(compactText(p))){j.map.delete(el);break;}
      }
    }
    const entries=[];
    for(const [el,t] of tags){
      if(!el.isConnected||((j.root===el||j.root.contains(el))&&!j.map.has(el))){removeTag(el);}
    }
    for(const e of j.map)entries.push(e);
    j.paints=entries;j.index=0;
  }
  function enqueue(root){
    if(!root||!root.isConnected||own(root))return;
    if(document.hidden){needsFull=true;return;}
    if(root.nodeType!==1)root=root.parentElement;
    if(!root||root.closest(EXCLUDE))return;
    for(const existing of dirty){
      if(existing.contains(root))return;
      if(root.contains(existing))dirty.delete(existing);
    }
    dirty.add(root);
    // Bound queue size when a huge application builds many nodes at once.
    if(dirty.size>120){
      let common=dirty.values().next().value;
      for(const item of dirty){while(common&&!common.contains(item))common=common.parentElement;if(!common)break;}
      dirty.clear();dirty.add(common||document.body);
    }
  }
  function schedule(){
    if(!ready||!active()||document.hidden||scheduled||debounce!==null)return;
    debounce=setTimeout(()=>{debounce=null;kick();},240);
  }
  function kick(){
    if(scheduled||!ready||!active()||document.hidden)return;
    scheduled=true;
    if(window.requestIdleCallback)requestIdleCallback(step,{timeout:800});else setTimeout(()=>step({timeRemaining:()=>5}),20);
  }
  function step(deadline){
    scheduled=false;
    if(!ready||!active()||document.hidden)return;
    const end=performance.now()+7;
    const hasTime=()=>performance.now()<end&&(deadline.didTimeout||deadline.timeRemaining()>1);
    if(paintDirty){paintDirty=false;repaintIterator=tags.entries();}
    while(repaintIterator&&hasTime()){
      const n=repaintIterator.next();if(n.done){repaintIterator=null;break;}
      const [el,t]=n.value;if(el.isConnected)paint(el,t.hits);else removeTag(el);
    }
    while(!repaintIterator&&hasTime()){
      if(!job){
        const root=dirty.values().next().value;if(!root)break;
        dirty.delete(root);if(!root.isConnected)continue;
        job={root,walker:document.createTreeWalker(root,NodeFilter.SHOW_TEXT),map:new Map(),paints:null,index:0};
      }
      if(job.paints){
        if(job.index>=job.paints.length){job=null;continue;}
        const [el,hits]=job.paints[job.index++];paint(el,hits);continue;
      }
      const node=job.walker.nextNode();
      if(node)inspect(node,job.map,job.root);
      else finish(job);
    }
    if(job||dirty.size||paintDirty||repaintIterator)kick();
  }
  function clear(){
    for(const e of tags.keys())removeTag(e);hoverEl=null;hideHover();dirty.clear();job=null;repaintIterator=null;paintDirty=false;
    if(debounce!==null){clearTimeout(debounce);debounce=null;}
  }
  function parentScope(el){return el?.parentElement&&el.parentElement!==document.body?el.parentElement:el;}
  const observer=new MutationObserver(records=>{
    if(!active())return;
    let touched=false,replacementTouched=false;
    for(const m of records){
      if(own(m.target)||portal.contains(m.target))continue;
      for(const el of replacedPrices){if(!el.isConnected||el===m.target||el.contains(m.target)||(m.target.nodeType===1&&m.target.contains(el))){restorePrice(el);replacementTouched=true;}}
      if(m.type==="characterData"){
        if(currencyHint.test(m.target.data)||tags.has(m.target.parentElement)||tags.has(m.target.parentElement?.parentElement)||currencyHint.test(m.oldValue||"")){enqueue(parentScope(m.target.parentElement));touched=true;}
      }else if(m.type==="attributes"){
        if(m.attributeName==="class"||m.attributeName==="style"){if(tags.has(m.target)||oldPrice.test(m.oldValue||"")||oldPrice.test(m.target.getAttribute("class")||"")||/line-through/.test((m.oldValue||"")+" "+(m.target.getAttribute("style")||""))){enqueue(m.target);touched=true;}}else{enqueue(m.target);touched=true;}
      }else{
        let removal=false;
        for(const n of m.removedNodes)if(!own(n)){removal=true;break;}
        if(removal){if(m.target!==document.body)enqueue(m.target);else for(const [e,t] of tags)if(!e.isConnected){removeTag(e);}touched=true;}
        for(const n of m.addedNodes){if(own(n))continue;if(n.nodeType===3){if(currencyHint.test(n.data)||tags.has(n.parentElement)){enqueue(parentScope(n.parentElement));touched=true;}}else if(n.nodeType===1&&!n.matches(EXCLUDE)){
          const text=n.textContent||"";
          if(currencyHint.test(text)&&/\d/.test(text)){enqueue(n);touched=true;}
          else if(/\d/.test(text)&&text.length<35&&currencyHint.test(compactText(n.parentElement))){enqueue(parentScope(n));touched=true;}
          else if(currencyHint.test(text)&&text.length<20){enqueue(parentScope(n));touched=true;}
        }}
      }
    }
    if(touched){schedule();requestLayout();}
    else if(replacementTouched)requestLayout();
  });
  function full(){job=null;dirty.clear();enqueue(document.body);schedule();}
  document.addEventListener("visibilitychange",()=>{if(document.hidden){restoreAllPrices();return;}requestLayout();if(needsFull){needsFull=false;full();}else kick();});
  api.storage.local.get(defaults,v=>{
    settings=normalize(v);site=siteFor(settings);ready=true;
    if(document.body){observer.observe(document.body,{subtree:true,childList:true,characterData:true,characterDataOldValue:true,attributes:true,attributeOldValue:true,attributeFilter:["hidden","aria-hidden","class","style"]});if(active())full();}
  });
  api.storage.onChanged.addListener((changes,area)=>{
    if(area!=="local")return;
    const keys=["enabled","mode","lang","selected","chicken","beef","iskender","cag","cagShis","iskenderPortion","chickenGrams","beefGrams","rates","rateDate","customFoods","siteProfiles","donerMode","displayMode"];if(!keys.some(k=>k in changes))return;
    const previous=active(),oldRates=settings.rates,previousCount=settings.selected.length,oldSite=site;
    restoreAllPrices();
    for(const k of keys)if(k in changes)settings[k]=changes[k].newValue??defaults[k];
    settings=normalize(settings);site=siteFor(settings);
    if(!active()){clear();return;}
    if(!previous||(!previousCount&&settings.selected.length)||changes.rates&&Object.keys(settings.rates).some(k=>!(k in oldRates))){full();return;}
    if(changes.displayMode||changes.donerMode||changes.siteProfiles)requestLayout();
    if(changes.customFoods||site.size!==oldSite.size||changes.rates||changes.rateDate||changes.chicken||changes.beef||changes.iskender||changes.cag||changes.cagShis||changes.iskenderPortion||changes.chickenGrams||changes.beefGrams||changes.selected||changes.lang||changes.mode){modeRevision++;paintDirty=true;if(document.hidden)needsFull=true;else schedule();}
  });
})();
