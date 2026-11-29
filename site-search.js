/* Site search: a search icon in the menu opens a pop-up with quick links; typing shows suggested searches and results.
   Everything runs in the browser from search-index.js; nothing typed is sent anywhere. */
(()=>{
if(window.__aadsSiteSearch)return;window.__aadsSiteSearch=1;
const shell=document.querySelector('.site-header .nav-shell');if(!shell)return;
const nav=document.getElementById('navigation'),toggle=shell.querySelector('.menu-toggle');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ICON='<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>';
const ARROW='<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const SMALL=ICON.replace('width="20" height="20"','width="16" height="16"');

/* ---------- styles ---------- */
const css=`
.ss-btn{display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;flex:none;border-radius:50%;border:1px solid transparent;background:transparent;color:var(--v-navy,#1E295A);cursor:pointer;padding:0;transition:background .2s,border-color .2s}
.ss-btn:hover{background:#EEF1F8;border-color:#DDE3F0}
.ss-btn:focus-visible{outline:2px solid var(--v-royal,#1334A6);outline-offset:2px}
.site-header .nav-shell>.ss-btn{margin-left:auto;margin-right:8px}
.ss{position:fixed;inset:0;z-index:2147483000;display:none}
.ss.is-open{display:block}
.ss-back{position:absolute;inset:0;background:rgba(20,28,64,.32);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;transition:opacity .25s ease}
.ss.is-in .ss-back{opacity:1}
.ss-panel{position:relative;margin:0 auto;max-width:780px;background:#fff;border:1px solid #DDE3F0;border-top:0;border-radius:0 0 24px 24px;box-shadow:0 30px 70px -30px rgba(20,28,64,.5);padding:22px 28px 26px;transform:translateY(-14px);opacity:0;transition:transform .32s cubic-bezier(.22,1,.36,1),opacity .25s ease;max-height:min(86vh,760px);display:flex;flex-direction:column}
.ss.is-in .ss-panel{transform:none;opacity:1}
.ss-bar{display:flex;align-items:center;gap:12px;border-bottom:1px solid #E4E9F3;padding:6px 0 16px}
.ss-bar>svg{color:#6B7699;flex:none;width:24px;height:24px}
.ss .ss-bar input.ss-input,.ss .ss-bar input.ss-input:focus,.ss .ss-bar input.ss-input:focus-visible{flex:1;width:auto;height:auto;border-radius:0!important;min-width:0;border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;padding:6px 0!important;font:600 24px/1.3 'Plus Jakarta Sans',Arial,sans-serif!important;color:var(--v-navy,#1E295A)!important;letter-spacing:-.01em}
.ss-input::placeholder{color:#A3ACC4;font-weight:500}
.ss-input::-webkit-search-cancel-button{display:none}
.ss-clear,.ss-close{flex:none;border:0;background:#F1F4FA;color:#4A5478;border-radius:999px;cursor:pointer;font:600 13px/1 'Plus Jakarta Sans',Arial,sans-serif;padding:9px 14px}
.ss-clear{background:transparent;padding:9px 6px;color:#6B7699}
.ss-clear[hidden]{display:none}
.ss-close:hover{background:#E6EBF5}
.ss-clear:focus-visible,.ss-close:focus-visible{outline:2px solid var(--v-royal,#1334A6);outline-offset:2px}
.ss-body{overflow-x:hidden;overflow-y:auto;margin:0 -12px;padding:18px 12px 4px;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#C9D1E4 transparent}
.ss-body::-webkit-scrollbar{width:8px;height:0}
.ss-body::-webkit-scrollbar-thumb{background:#C9D1E4;border-radius:8px}
.ss-body::-webkit-scrollbar-track{background:transparent}
.ss-h{font:700 11px/1 'Plus Jakarta Sans',Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#7A84A3;margin:4px 0 10px}
.ss-list{list-style:none;margin:0 0 20px;padding:0;overflow:hidden}
.ss-item{display:flex;align-items:center;gap:12px;padding:10px 12px;margin:0;border-radius:12px;color:var(--v-navy,#1E295A);text-decoration:none!important;font:600 15px/1.35 'Plus Jakarta Sans',Arial,sans-serif;cursor:pointer;transition:background .15s}
.ss-item>svg{flex:none;color:#8A93B0;transition:transform .2s,color .2s}
.ss-item:hover,.ss-item.is-act{background:#F1F4FA}
.ss-item:hover>svg,.ss-item.is-act>svg{color:var(--v-royal,#1334A6)}
.ss-quick .ss-item:hover>svg,.ss-quick .ss-item.is-act>svg{transform:translateX(3px)}
.ss-sug .ss-item{font-weight:500}
.ss-sug b{font-weight:700}
.ss-res .ss-item{align-items:flex-start}
.ss-res .ss-txt{display:flex;flex-direction:column;gap:3px;min-width:0}
.ss-res .ss-d{font:400 13px/1.5 'Plus Jakarta Sans',Arial,sans-serif;color:#5A6482;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}
.ss-tag{flex:none;margin-top:1px;width:104px;white-space:nowrap;font:700 10.5px/1 'Plus Jakarta Sans',Arial,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--v-royal,#1334A6);background:#EEF1FA;border-radius:999px;padding:6px 9px;text-align:center}
.ss-empty{font:500 15px/1.5 'Plus Jakarta Sans',Arial,sans-serif;color:#4A5478;margin:2px 0 20px}
.ss-foot{font:400 12px/1.4 'Plus Jakarta Sans',Arial,sans-serif;color:#8A93B0;margin-top:2px}
.ss-foot kbd{font:600 11px/1 'Plus Jakarta Sans',Arial,sans-serif;border:1px solid #DDE3F0;border-radius:6px;padding:3px 6px;background:#F7F9FD;color:#4A5478}
html.ss-lock,html.ss-lock body{overflow:hidden!important}
@media (max-width:700px){
 .ss-panel{max-width:none;border-radius:0 0 20px 20px;padding:14px 16px 18px;max-height:92vh}
 .ss-input{font-size:19px!important}
 .ss-close{padding:9px 12px}
 .ss-res .ss-item{flex-direction:column;gap:6px}
 .ss-tag{width:auto}
 .ss-foot{display:none}
 .site-header .nav-shell>.ss-btn{margin-right:4px}
}
@media (prefers-reduced-motion:reduce){.ss-back,.ss-panel{transition:none}.ss-panel{transform:none}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

/* ---------- button in the menu ---------- */
const btn=document.createElement('button');btn.type='button';btn.className='ss-btn';btn.setAttribute('aria-label','Search the site');btn.setAttribute('aria-haspopup','dialog');btn.innerHTML=ICON;
const compact=()=>toggle&&getComputedStyle(toggle).display!=='none';
const place=()=>{if(compact()){if(btn.parentNode!==shell||btn.nextSibling!==toggle)shell.insertBefore(btn,toggle)}
 else if(nav){const ref=nav.querySelector('.nav-order')||nav.querySelector('.nav-contact');if(btn.parentNode!==nav||btn.nextSibling!==ref)nav.insertBefore(btn,ref)}};
place();addEventListener('resize',place,{passive:true});

/* ---------- pop-up ---------- */
const QUICK=[['Place an Order','./place-an-order.html'],['Discuss Your Request','./request.html'],['Check a Request Status','./request-status.html'],['All Services','./index.html#services'],['Intelligence Center','./intelligence-center.html'],['FAQs','./faq.html'],['Get in Touch','./index.html#contactUs']];
const SUGGEST=['UCC search','Lien search','Municipal lien search','Title search','Certificate of good standing','Apostille','OFAC search','Registered agent','Bankruptcy search','Criminal records search','UCC filing','Litigation search'];
const box=document.createElement('div');box.className='ss';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Search AADS');
box.innerHTML=`<div class="ss-back"></div><div class="ss-panel"><div class="ss-bar">${ICON}<input class="ss-input" type="search" placeholder="Search aads.com" autocomplete="off" spellcheck="false" aria-label="Search the site" role="combobox" aria-expanded="true" aria-controls="ss-body" aria-autocomplete="list"><button type="button" class="ss-clear" hidden>Clear</button><button type="button" class="ss-close" aria-label="Close search">Close</button></div><div class="ss-body" id="ss-body" role="listbox"></div></div>`;
document.body.appendChild(box);
const input=box.querySelector('.ss-input'),body=box.querySelector('.ss-body'),clear=box.querySelector('.ss-clear');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fold=s=>String(s||'').normalize('NFKD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[’']/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim();

let index=null,loading=null;
const load=()=>index?Promise.resolve(index):loading||(loading=new Promise(res=>{if(window.AADS_SITE_INDEX)return res();const s=document.createElement('script');s.src='./search-index.js';s.onload=res;s.onerror=res;document.head.appendChild(s)}).then(()=>{
 index=(window.AADS_SITE_INDEX||[]).map(e=>({...e,ft:fold(e.t),fk:fold(e.k),fd:fold(e.d)}));
 const extra=index.filter(e=>/Services|Guides|Glossary/.test(e.g)).map(e=>e.t.replace(/\s*[—:|].*$/,''));
 const seen=new Set();vocab=[...SUGGEST,...extra].filter(t=>{const k=fold(t);if(seen.has(k))return false;seen.add(k);return true}).map(t=>({t,f:fold(t)}));return index}));
let vocab=SUGGEST.map(t=>({t,f:fold(t)}));
const BOOST={Services:14,Requests:10,Pages:6,'Who We Help':6,Guides:5,FAQ:3,Glossary:2,Blog:0};
const search=q=>{const toks=fold(q).split(' ').filter(Boolean);if(!toks.length||!index)return[];const full=fold(q);
 const out=[];for(const e of index){let s=0,ok=true;
  for(const t of toks){const w=new RegExp('(^| )'+t.replace(/[^a-z0-9]/g,''));let m=0;
   if(w.test(e.ft))m=12;else if(e.ft.includes(t))m=7;else if(w.test(e.fk))m=4;else if(e.fk.includes(t)||e.fd.includes(t))m=2;
   if(!m&&t.length>3&&(e.ft+' '+e.fk).includes(t.slice(0,-1)))m=1;
   if(!m){ok=false;break}s+=m}
  if(!ok)continue;if(e.ft===full)s+=60;else if(e.ft.startsWith(full))s+=25;else if(e.ft.includes(full))s+=12;
  out.push([s+(BOOST[e.g]||0),e])}
 return out.sort((a,b)=>b[0]-a[0]).slice(0,8).map(x=>x[1])};
const suggest=q=>{const f=fold(q);if(!f)return[];const toks=f.split(' ');
 return vocab.filter(v=>v.f!==f&&toks.every(t=>(' '+v.f).includes(' '+t)||v.f.includes(t))).sort((a,b)=>(b.f.startsWith(f)-a.f.startsWith(f))||a.t.length-b.t.length).slice(0,4).map(v=>v.t)};
const hl=(text,q)=>{const toks=fold(q).split(' ').filter(Boolean);let h=esc(text);for(const t of toks){h=h.replace(new RegExp('(^|[^a-z0-9])('+t.replace(/[^a-z0-9]/gi,'')+')','gi'),'$1<b>$2</b>')}return h};

let items=[],act=-1,opener=null;
const setAct=i=>{items.forEach(x=>x.classList.remove('is-act'));act=i;if(items[i]){items[i].classList.add('is-act');items[i].scrollIntoView({block:'nearest'});input.setAttribute('aria-activedescendant',items[i].id)}else input.removeAttribute('aria-activedescendant')};
const quickHTML=(h='Quick Links')=>`<p class="ss-h">${h}</p><ul class="ss-list ss-quick">${QUICK.map(([t,u])=>`<li><a class="ss-item" role="option" href="${u}">${ARROW}<span>${esc(t)}</span></a></li>`).join('')}</ul>`;
const render=()=>{const q=input.value.trim();clear.hidden=!q;let h='';
 if(!q){h=quickHTML()+`<p class="ss-foot">Tip: press <kbd>/</kbd> on any page to search.</p>`}
 else{const sug=suggest(q),res=search(q);
  if(sug.length)h+=`<p class="ss-h">Suggested Searches</p><ul class="ss-list ss-sug">${sug.map(s=>`<li><a class="ss-item" role="option" href="#" data-q="${esc(s)}">${SMALL}<span>${hl(s,q)}</span></a></li>`).join('')}</ul>`;
  if(res.length)h+=`<p class="ss-h">Results</p><ul class="ss-list ss-res">${res.map(e=>`<li><a class="ss-item" role="option" href="${esc(e.u)}"><span class="ss-tag">${esc(e.g)}</span><span class="ss-txt"><span>${hl(e.t,q)}</span>${e.d?`<span class="ss-d">${esc(e.d)}</span>`:''}</span></a></li>`).join('')}</ul>`;
  else if(index)h+=`<p class="ss-empty">No results for “${esc(q)}”. Try a service, a document or a state, or start from a quick link.</p>`+quickHTML('Quick Links');}
 body.innerHTML=h;items=[...body.querySelectorAll('.ss-item')];items.forEach((x,i)=>x.id='ss-o'+i);setAct(-1)};
input.addEventListener('input',()=>{load().then(render);render()});
body.addEventListener('click',e=>{const a=e.target.closest('.ss-item');if(!a)return;
 if(a.dataset.q!=null){e.preventDefault();input.value=a.dataset.q;input.focus();load().then(render);return}
 const u=a.getAttribute('href')||'';const here=location.pathname.split('/').pop()||'index.html';
 if(u.includes('#')&&u.split('#')[0].replace('./','')===here){close(false)}});
clear.addEventListener('click',()=>{input.value='';render();input.focus()});
box.querySelector('.ss-close').addEventListener('click',()=>close());
box.querySelector('.ss-back').addEventListener('click',()=>close());
box.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();close();return}
 if(e.key==='ArrowDown'){e.preventDefault();setAct(Math.min(items.length-1,act+1));return}
 if(e.key==='ArrowUp'){e.preventDefault();setAct(Math.max(-1,act-1));if(act<0)input.focus();return}
 if(e.key==='Enter'&&e.target===input){const t=items[act]||body.querySelector('.ss-res .ss-item')||items[0];if(t){e.preventDefault();t.click();if(t.dataset.q==null&&!t.defaultPrevented)location.href=t.href}return}
 if(e.key==='Tab'){const f=[...box.querySelectorAll('input,button:not([hidden]),a.ss-item')];const i=f.indexOf(document.activeElement);
  if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});
function open(){if(box.classList.contains('is-open'))return;opener=document.activeElement;
 if(nav&&nav.classList.contains('open')&&toggle)toggle.click();
 const hdr=document.querySelector('.site-header');box.querySelector('.ss-panel').style.marginTop='0px';
 box.classList.add('is-open');document.documentElement.classList.add('ss-lock');btn.setAttribute('aria-expanded','true');
 render();load().then(()=>{if(input.value)render()});
 requestAnimationFrame(()=>{box.classList.add('is-in');input.focus({preventScroll:true});input.select()})}
function close(refocus=true){if(!box.classList.contains('is-open'))return;box.classList.remove('is-in');btn.setAttribute('aria-expanded','false');
 document.documentElement.classList.remove('ss-lock');const done=()=>box.classList.remove('is-open');reduce?done():setTimeout(done,260);
 if(refocus&&opener&&opener.focus)opener.focus({preventScroll:true})}
btn.addEventListener('click',open);
addEventListener('keydown',e=>{const t=e.target,typing=t&&(t.isContentEditable||/^(input|textarea|select)$/i.test(t.tagName));
 if((e.key==='/'&&!typing&&!e.metaKey&&!e.ctrlKey)||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')){e.preventDefault();open()}});
addEventListener('pageshow',()=>close(false));
})();
