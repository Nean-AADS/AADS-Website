/* (animation uses translate/scale, not transform, so the panel keeps its own centring transform) */
/* Top-bar drop-down menus (Services, Packages): only one open at a time, close on any click
   outside or Escape, and open/close with a short smooth pop (22 Dec). */
(function(){
var d=document,menus=[].slice.call(d.querySelectorAll('.site-header details.services-menu'));if(!menus.length)return;
var desk=matchMedia('(min-width:1181px)'),calm=matchMedia('(prefers-reduced-motion: reduce)');
var st=d.createElement('style');
st.textContent='@media (min-width:1181px){.site-header details.services-menu>.services-panel{transform-origin:top center}'+
'.site-header details.services-menu[open]:not(.is-closing)>.services-panel{animation:aadsNavIn .32s cubic-bezier(.16,1,.3,1) both}'+
'.site-header details.services-menu.is-closing>.services-panel{animation:aadsNavOut .18s ease-in both}}'+
'@keyframes aadsNavIn{from{opacity:0;translate:0 -8px;scale:.97}to{opacity:1;translate:0 0;scale:1}}'+
'@keyframes aadsNavOut{from{opacity:1;translate:0 0;scale:1}to{opacity:0;translate:0 -6px;scale:.98}}'+
'@media (prefers-reduced-motion:reduce){.site-header details.services-menu>.services-panel{animation:none!important}}';
d.head.appendChild(st);
function close(m){
  if(!m.open||m.classList.contains('is-closing'))return;
  if(!desk.matches||calm.matches){m.open=false;return}
  m.classList.add('is-closing');
  setTimeout(function(){m.classList.remove('is-closing');m.open=false},170);
}
menus.forEach(function(m){
  var s=m.querySelector('summary');
  if(s)s.addEventListener('click',function(e){if(m.open){e.preventDefault();close(m)}});
  m.addEventListener('toggle',function(){if(m.open)menus.forEach(function(o){if(o!==m)close(o)})});
});
d.addEventListener('pointerdown',function(e){if(!desk.matches)return;menus.forEach(function(m){if(m.open&&!m.contains(e.target))close(m)})});
d.addEventListener('focusin',function(e){if(!desk.matches)return;menus.forEach(function(m){if(m.open&&!m.contains(e.target))close(m)})});
d.addEventListener('keydown',function(e){if(e.key!=='Escape')return;menus.forEach(function(m){if(m.open){close(m);var s=m.querySelector('summary');if(s)s.focus()}})});
menus.forEach(function(m){m.querySelectorAll('.services-panel a').forEach(function(a){a.addEventListener('click',function(){m.open=false})})});
})();
