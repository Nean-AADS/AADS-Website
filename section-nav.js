/* Floating previous / next section buttons (16 Dec) */
(function(){
var d=document;if(d.querySelector('.snav'))return;
var css='.snav{position:fixed;right:18px;bottom:22px;z-index:60;display:flex;flex-direction:column;gap:8px;transition:opacity .3s ease}.snav button{width:46px;height:46px;border-radius:50%;border:1.5px solid #C9D2EA;background:#fff;color:#1E295A;display:grid;place-items:center;cursor:pointer;box-shadow:0 10px 24px -14px rgba(30,41,90,.55);transition:background .2s ease,color .2s ease,border-color .2s ease,opacity .2s ease}.snav button:hover,.snav button:focus-visible{background:#1E295A;color:#fff;border-color:#1E295A}.snav button:focus-visible{outline:2px solid #1334A6;outline-offset:2px}.snav button[disabled]{opacity:.35;pointer-events:none}.snav svg{width:20px;height:20px}@media (max-width:600px){.snav{right:12px;bottom:14px;gap:6px}.snav button{width:40px;height:40px}}@media print{.snav{display:none}}';
var st=d.createElement('style');st.textContent=css;d.head.appendChild(st);
function list(){var main=d.querySelector('main')||d.body;var out=[];var top=main.previousElementSibling;
 if(top&&top.tagName!=='HEADER'&&top.offsetHeight>150)out.push(top);
 [].forEach.call(main.children,function(c){if(c.offsetHeight>60&&getComputedStyle(c).display!=='none')out.push(c)});
 var f=d.querySelector('footer');if(f)out.push(f);return out}
function off(){var h=d.querySelector('header');if(!h)return 0;var p=getComputedStyle(h).position;return (p==='fixed'||p==='sticky')?h.offsetHeight:0}
function y(e){return e.getBoundingClientRect().top+window.scrollY-off()}
function go(dir){var s=list(),cur=window.scrollY,t=null;
 if(dir>0){for(var i=0;i<s.length;i++){if(y(s[i])>cur+8){t=s[i];break}}}
 else{for(var j=s.length-1;j>=0;j--){if(y(s[j])<cur-8){t=s[j];break}}}
 var to=t?y(t):(dir>0?d.documentElement.scrollHeight:0);
 var rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 window.scrollTo({top:Math.max(0,to),behavior:rm?'auto':'smooth'})}
var ic=function(p){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+p+'" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
var nav=d.createElement('div');nav.className='snav';nav.setAttribute('role','group');nav.setAttribute('aria-label','Move between sections');
var up=d.createElement('button');up.type='button';up.setAttribute('aria-label','Previous section');up.title='Previous section';up.innerHTML=ic('M6 15l6-6 6 6');
var dn=d.createElement('button');dn.type='button';dn.setAttribute('aria-label','Next section');dn.title='Next section';dn.innerHTML=ic('M6 9l6 6 6-6');
up.onclick=function(){go(-1)};dn.onclick=function(){go(1)};nav.append(up,dn);
function upd(){var max=d.documentElement.scrollHeight-window.innerHeight;up.disabled=window.scrollY<8;dn.disabled=window.scrollY>max-8}
function init(){d.body.appendChild(nav);upd();window.addEventListener('scroll',upd,{passive:true});window.addEventListener('resize',upd)}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init);else init();
})();
