/* Contact question form + Voices of Jignasu. Talks to the same Google Sheet backend. */
(function(){
var A=window.AJA||{},$=function(i){return document.getElementById(i)};
function post(p){return fetch(A.API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(p)}).then(function(r){return r.json()})}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function wire(f,btn,msg,done,build,idmap){
  if(!f)return;
  f.addEventListener('submit',function(ev){
    ev.preventDefault();msg.textContent='';msg.className='msg';
    var p=build();if(typeof p==='string'){msg.textContent=p;msg.className='msg bad';return}
    btn.disabled=true;var old=btn.textContent;btn.textContent='Sending…';
    post(p).then(function(j){
      if(j&&j.ok){f.hidden=true;done.hidden=false;return}
      if(j&&j.error==='rejected'){f.hidden=true;done.hidden=false;return}
      msg.textContent=(j&&j.message)||'Something went wrong. Please try again.';msg.className='msg bad';
      var el=j&&j.field&&$(idmap[j.field]);if(el)el.focus();
    }).catch(function(){msg.textContent='Could not connect. Please check your internet and try again.';msg.className='msg bad'})
    .then(function(){btn.disabled=false;btn.textContent=old});
  });
}
var em=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
wire($('qf'),$('qb'),$('qm'),$('qd'),function(){
  var n=$('qn').value.trim(),e=$('qe').value.trim(),q=$('qq').value.trim();
  if(n.length<2){$('qn').focus();return 'Please enter your name.'}
  if(!em.test(e)){$('qe').focus();return 'Please enter a valid email address.'}
  if(q.length<5){$('qq').focus();return 'Please write your question.'}
  return {action:'question',name:n,email:e,question:q,website:$('qw').value};
},{name:'qn',email:'qe',question:'qq'});
wire($('vf'),$('vb'),$('vm'),$('vd'),function(){
  var n=$('vn').value.trim(),e=$('ve').value.trim(),t=$('vt').value.trim();
  if(n.length<2){$('vn').focus();return 'Please enter your first name.'}
  if(!em.test(e)){$('ve').focus();return 'Please enter a valid email address.'}
  if(t.length<15){$('vt').focus();return 'Please share a few words about your experience.'}
  if(!$('vc').checked)return 'Please tick the box to allow us to show your words.';
  return {action:'voice',name:n,email:e,service:$('vs').value,text:t,consent:true,website:$('vw').value};
},{name:'vn',email:'ve',text:'vt',consent:'vc'});
var L=$('vl');
if(L)fetch(A.API+'?action=voices&_='+Date.now()).then(function(r){return r.json()}).then(function(j){
  var v=(j&&j.voices)||[];
  L.innerHTML=v.length?v.map(function(x){return '<figure class="vc"><blockquote>'+esc(x.text)+'</blockquote><figcaption>'+esc(x.name)+(x.service?' <span>· '+esc(x.service)+'</span>':'')+'</figcaption></figure>'}).join(''):'<p class="msg">Words from our Jignasu will appear here soon.</p>';
}).catch(function(){L.innerHTML='<p class="msg">Could not load right now. Please try again later.</p>'});
})();
