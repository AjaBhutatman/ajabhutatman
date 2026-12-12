/* Shared menu for every page. To add a new page: copy page-template.html, then add ONE line in the list below. */
(function(){
var PAGES=[['index.html','Home'],['about.html','About'],['services.html','Offerings'],['guidelines.html','Guidelines'],['book.html','Book'],['voices.html','Voices of Jignasu'],['contact.html','Contact']];
var cur=location.pathname.split('/').pop()||'index.html';
var html=PAGES.map(function(p){return '<a href="'+p[0]+'"'+(p[0]===cur?' aria-current="page"':'')+'>'+p[1]+'</a>'}).join('');
var h=document.querySelector('header.top,nav.menu');var brand=(h&&h.matches('header.top'))?'<a class="brand" href="index.html" aria-label="Aja Bhūtātman, home"><img src="home-logo.png" alt="" width="48" height="48"><span>Aja Bhūtātman</span></a>':'';if(h)h.innerHTML=brand+html;
})();
/* Home: keep the Sanskrit line and the menu on one text baseline, whatever fonts the browser loads. */
(function(){
var sk=document.querySelector('.sk'),mn=document.querySelector('nav.menu');
if(!sk||!mn)return;
function base(el){var p=document.createElement('span');p.style.cssText='display:inline-block;width:0;height:0;vertical-align:baseline';el.appendChild(p);var y=p.getBoundingClientRect().bottom;el.removeChild(p);return y}
function fit(){sk.style.marginTop='0px';if(getComputedStyle(sk).position!=='absolute'||getComputedStyle(mn).position!=='absolute')return;var a=base(sk),b=base(mn.querySelector('a')||mn);if(isFinite(a)&&isFinite(b))sk.style.marginTop=(b-a)+'px'}
fit();window.addEventListener('resize',fit);window.addEventListener('load',fit);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);
})();
