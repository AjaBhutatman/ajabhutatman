/* Shared menu for every page. To add a new page: copy page-template.html, then add ONE line in the list below. */
(function(){
var PAGES=[['index.html','Home'],['about.html','About'],['services.html','Services'],['guidelines.html','Guidelines'],['book.html','Book'],['voices.html','Voices of Jignasu'],['contact.html','Contact']];
var cur=location.pathname.split('/').pop()||'index.html';
var html=PAGES.map(function(p){return '<a href="'+p[0]+'"'+(p[0]===cur?' aria-current="page"':'')+'>'+p[1]+'</a>'}).join('');
var h=document.querySelector('header.top,nav.menu');if(h)h.innerHTML=html;
})();
