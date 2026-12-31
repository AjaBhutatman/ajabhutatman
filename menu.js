/* Phone menu: a see-through side drawer. Desktop menus are untouched. */
(function(){
var PAGES=[['index.html','Home'],['about.html','About'],['services.html','Offerings'],['guidelines.html','Guidelines'],['book.html','Book'],['voices.html','Voices of Jignasu'],['contact.html','Contact']];
var cur=location.pathname.split('/').pop()||'index.html';
var css='@media(max-width:820px){header.top>a:not(.brand),header.hd nav,nav.menu{display:none!important}header.top{justify-content:space-between!important;flex-wrap:nowrap!important;align-items:center}header.hd{flex-wrap:nowrap!important}header.top .brand{flex:1 1 auto!important;min-width:0;margin:0!important;font-size:clamp(17px,5.3vw,24px)!important;white-space:nowrap}header.top .brand img{width:62px!important;height:62px!important}.mb{display:flex!important}}'+
'.mb{display:none;flex:none;width:42px;height:42px;border:1px solid #6e5a8c;border-radius:50%;background:transparent;cursor:pointer;flex-direction:column;gap:5px;align-items:center;justify-content:center;padding:0;margin-left:auto}.mb i{display:block;width:18px;height:1.5px;background:#3b2a5a}'+
'.mv{position:fixed;inset:0;z-index:100000;background:rgba(40,20,60,.2);opacity:0;visibility:hidden;transition:opacity .3s,visibility .3s}.mv.on{opacity:1;visibility:visible}'+
'.md{position:fixed;top:0;right:0;bottom:0;width:min(340px,88vw);z-index:100001;background:rgba(205,197,232,.3);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border-left:1px solid rgba(255,255,255,.55);box-shadow:-10px 0 30px rgba(40,20,60,.28);padding:16px 24px 24px;transform:translateX(105%);transition:transform .35s ease;overflow-y:auto;font-family:Jost,system-ui,sans-serif}.md.on{transform:none}'+
'.md .x{display:block;margin:0 0 0 auto;width:40px;height:40px;border:0;background:transparent;font-size:26px;line-height:1;color:#2e1d47;cursor:pointer}'+
'.md .bn{text-align:center;margin:0 0 10px}.md .bn img{width:150px;height:auto}.md .bn b{display:block;margin-top:4px;font:600 18px/1.2 "Cormorant Garamond",Georgia,serif;letter-spacing:.16em;color:#2e1d47;text-transform:uppercase}'+
'.md .inf{display:flex;align-items:center;justify-content:center;gap:8px;margin:10px auto 6px}.md .inf i{display:block;width:54px;height:1px}.md .inf i:first-child{background:linear-gradient(90deg,transparent,#b8923e)}.md .inf i:last-child{background:linear-gradient(90deg,#b8923e,transparent)}.md .inf svg{width:30px;height:14px}'+
'.md a.l{display:block;padding:13px 6px;font-size:13px;letter-spacing:.2em;text-transform:uppercase;font-weight:500;color:#2e1d47;text-decoration:none;border-bottom:1px solid rgba(59,42,90,.18);transition:background .2s,color .2s,padding .2s}'+
'.md a.l:hover,.md a.l:focus-visible,.md a.l:active{background:rgba(255,255,255,.45);color:#9a7533;padding-left:14px;outline:0}.md a.l[aria-current=page]{color:#9a7533;font-weight:600}'+
'.md a.bk{display:block;margin-top:20px;background:#3b2a5a;color:#fff;border-radius:30px;padding:13px;text-align:center;text-decoration:none;font-size:12.5px;letter-spacing:.18em;text-transform:uppercase;font-weight:500;transition:background .2s}.md a.bk:hover,.md a.bk:active{background:#a9833d}'+
'@media(min-width:821px){.mv,.md{display:none}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function build(){
var h=document.querySelector('header.top,header.hd');if(!h||h.querySelector('.mb'))return;
var b=document.createElement('button');b.type='button';b.className='mb';b.setAttribute('aria-label','Open menu');b.setAttribute('aria-expanded','false');b.innerHTML='<i></i><i></i><i></i>';h.appendChild(b);
var links=PAGES.filter(function(p){return p[0]!=='book.html'}).map(function(p){return '<a class="l" href="'+p[0]+'"'+(p[0]===cur?' aria-current="page"':'')+'>'+p[1]+'</a>'}).join('');
var v=document.createElement('div');v.className='mv';
var d=document.createElement('aside');d.className='md';d.setAttribute('aria-label','Menu');d.setAttribute('aria-hidden','true');
d.innerHTML='<button type="button" class="x" aria-label="Close menu">&times;</button><div class="bn"><img src="home-logo.png" alt="" width="150" height="150"><b>Aja Bhūtātman</b><div class="inf"><i></i><svg viewBox="0 0 30 14" fill="none" stroke="#b8923e" stroke-width="1.3" stroke-linecap="round"><path d="M15 7C12 2 6 1.5 3.5 4.5S3 10.5 6 12 12.5 11.5 15 7 18 2 24 2.5 28.5 6.5 26 10 18 12 15 7Z"/></svg><i></i></div></div>'+links+'<a class="bk" href="book.html">Book a session</a>';
document.body.appendChild(v);document.body.appendChild(d);
function set(o){v.classList.toggle('on',o);d.classList.toggle('on',o);d.setAttribute('aria-hidden',o?'false':'true');b.setAttribute('aria-expanded',o?'true':'false');document.documentElement.style.overflow=o?'hidden':'';if(o)d.querySelector('.x').focus();else b.focus()}
b.addEventListener('click',function(){set(true)});v.addEventListener('click',function(){set(false)});d.querySelector('.x').addEventListener('click',function(){set(false)});
d.addEventListener('click',function(e){if(e.target.closest('a'))set(false)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&d.classList.contains('on'))set(false)});
window.addEventListener('resize',function(){if(innerWidth>820&&d.classList.contains('on'))set(false)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();

/* Small animations: menu grow, send progress, loading shimmer, magnetic book button, topic pill glide, card tilt. */
(function(){
var ACC='#B7A3D9';
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
if(calm)return;
var css='.md{transform-origin:calc(100% - 45px) 40px;transform:scale(.05)!important;opacity:0;visibility:hidden;transition:transform .4s cubic-bezier(.3,1.25,.5,1),opacity .25s,visibility .4s!important}.md.on{transform:none!important;opacity:1;visibility:visible}'+
'@media(max-width:860px){.gnav nav.on{animation:fxgrow .35s cubic-bezier(.3,1.25,.5,1);transform-origin:top right}}@keyframes fxgrow{from{transform:scale(.1);opacity:0}}'+
'button.fxbusy{position:relative!important;overflow:hidden;opacity:1!important}button.fxbusy::after{content:"";position:absolute;left:0;bottom:0;height:5px;width:92%;background:'+ACC+';animation:fxbar 20s cubic-bezier(.05,.7,.2,1) both}@keyframes fxbar{from{width:0}}'+
'.fxshim{background-image:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.9) 50%,transparent 70%),linear-gradient('+ACC+'44,'+ACC+'44)!important;background-size:200% 100%,100% 100%!important;animation:fxshim 1.2s linear infinite}@keyframes fxshim{from{background-position:200% 0,0 0}to{background-position:-200% 0,0 0}}'+
'.fxwait{border-radius:14px;padding:26px;margin:10px 0}'+
'.fxmag{transition:translate .25s ease-out}'+
'.fxpill{position:absolute;pointer-events:none;border-radius:999px;background:'+ACC+';opacity:.75;z-index:3;transition:all .42s cubic-bezier(.3,1.25,.5,1)}'+
'.dc,.rc{transition-property:transform,opacity,filter,rotate;rotate:var(--fxr,0deg)}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

function start(){
/* send button progress */
function busy(b){b.classList.toggle('fxbusy',/^Sending/.test(b.textContent))}
new MutationObserver(function(list){list.forEach(function(m){var n=m.target.nodeType===3?m.target.parentNode:m.target,b=n&&n.closest&&n.closest('button');if(b)busy(b)})}).observe(document.body,{subtree:true,childList:true,characterData:true});

/* shimmer while pictures load */
function shim(img){if(img.complete||img.__fx)return;img.__fx=1;img.classList.add('fxshim');function off(){img.classList.remove('fxshim')}img.addEventListener('load',off);img.addEventListener('error',off)}
[].forEach.call(document.images,shim);

/* shimmer while the price loads */
var pb=document.getElementById('pricebox');
if(pb&&window.fetch){var real=window.fetch,wait=null;window.fetch=function(u){var p=real.apply(this,arguments);if(String(u).indexOf('action=quote')>-1){if(!wait){wait=document.createElement('div');wait.className='fxshim fxwait';wait.setAttribute('aria-label','Loading price')}pb.parentNode.insertBefore(wait,pb);var off=function(){if(wait.parentNode)wait.parentNode.removeChild(wait)};p.then(function(){setTimeout(off,150)},off)}return p}}

/* book button leans towards the mouse */
if(matchMedia('(hover:hover) and (pointer:fine)').matches){[].forEach.call(document.querySelectorAll('a[href^="book.html"]'),function(a){if(!/book/i.test(a.textContent)||a.closest('nav'))return;a.classList.add('fxmag');if(getComputedStyle(a).display==='inline')a.style.display='inline-block';
a.addEventListener('mousemove',function(e){var r=a.getBoundingClientRect();a.style.translate=((e.clientX-r.left-r.width/2)*.18)+'px '+((e.clientY-r.top-r.height/2)*.3)+'px'});a.addEventListener('mouseleave',function(){a.style.translate=''})})}

/* topic and card-count pill glide */
[].forEach.call(document.querySelectorAll('#cards .chips'),function(g){g.style.position='relative';g.addEventListener('click',function(e){var to=e.target.closest('.chip'),from=g.querySelector('.chip.on');if(!to||!from||to===from)return;var pill=document.createElement('span');pill.className='fxpill';
function at(c){pill.style.left=c.offsetLeft+'px';pill.style.top=c.offsetTop+'px';pill.style.width=c.offsetWidth+'px';pill.style.height=c.offsetHeight+'px'}
at(from);g.appendChild(pill);pill.getBoundingClientRect();at(to);setTimeout(function(){pill.style.opacity=0},330);setTimeout(function(){pill.remove()},760)},true)});

/* tarot card tilt */
document.addEventListener('pointermove',function(e){var c=e.target.closest&&e.target.closest('.dc,.rc');if(!c)return;var r=c.getBoundingClientRect();c.style.setProperty('--fxr',(((e.clientX-r.left)/r.width-.5)*14)+'deg')});
document.addEventListener('pointerout',function(e){var c=e.target.closest&&e.target.closest('.dc,.rc');if(c)c.style.removeProperty('--fxr')});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
