(function(){
const AJ=window.AJA,$=id=>document.getElementById(id),app=$('app');
let PIN='',DATA=null,TAB='new',BUSY=false,MSG='';
try{localStorage.removeItem('aja_pin')}catch(e){}
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],DAY=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const fd=(d)=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(d||'');if(!m)return d||'';const dt=new Date(+m[1],+m[2]-1,+m[3]);return DAY[dt.getDay()]+' '+(+m[3])+' '+MON[+m[2]-1]};
const ft=(t)=>{const m=/^(\d{1,2}):(\d{2})/.exec(t||'');if(!m)return t||'';let h=+m[1];const ap=h>=12?'pm':'am';h=h%12||12;return h+':'+m[2]+' '+ap};
const sk=s=>s.replace(/ /g,'');
async function call(o){const r=await fetch(AJ.API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({pin:PIN},o))});return r.json()}
function login(err){
 $('hb').hidden=true;
 app.innerHTML='<div class="login"><h2>Private page</h2><div class="sm">Enter your PIN</div><input id="pin" type="password" inputmode="numeric" autocomplete="off" placeholder="••••••"><br><button class="b" id="go" style="min-width:200px;padding:13px">Open</button>'+(err?'<p class="sm" style="color:#a8434f">'+esc(err)+'</p>':'')+'<p><a href="#" id="fg" class="sm">Forgot PIN?</a></p></div>';
 const go=async()=>{PIN=$('pin').value.trim();if(!PIN)return;$('go').disabled=true;await load(true)};
 $('go').onclick=go;$('pin').onkeydown=e=>{if(e.key==='Enter')go()};$('fg').onclick=e=>{e.preventDefault();forgot()};
}
async function forgot(note){
 app.innerHTML='<div class="login"><h2>Forgot PIN</h2><div class="sm">We will email a 6-digit code to your own email.</div><p><button class="b" id="sc" style="min-width:200px;padding:13px">Send me a code</button></p><p class="sm" id="fm">'+esc(note||'')+'</p><p><a href="#" id="bk" class="sm">Back</a></p></div>';
 $('bk').onclick=e=>{e.preventDefault();login()};
 $('sc').onclick=async()=>{$('sc').disabled=true;$('fm').textContent='Sending…';let j;try{j=await call({action:'adminForgot'})}catch(e){j={ok:false,message:'Could not reach the server. Please try again.'}}
  if(!j.ok){$('fm').textContent=j.message;$('sc').disabled=false;return}
  app.innerHTML='<div class="login"><h2>Enter the code</h2><div class="sm">'+esc(j.message)+'</div><input id="cd" inputmode="numeric" autocomplete="one-time-code" placeholder="Code"><input id="np" type="password" inputmode="numeric" placeholder="New PIN (4 to 8 digits)" style="letter-spacing:2px;font-size:16px"><br><button class="b" id="sv" style="min-width:200px;padding:13px">Save new PIN</button><p class="sm" id="fm2" style="color:#a8434f"></p><p><a href="#" id="bk2" class="sm">Back</a></p></div>';
  $('bk2').onclick=e=>{e.preventDefault();login()};
  $('sv').onclick=async()=>{const code=$('cd').value.trim(),np=$('np').value.trim();$('sv').disabled=true;let r;try{r=await call({action:'adminReset',code,newPin:np})}catch(e){r={ok:false,message:'Could not reach the server. Please try again.'}}
   if(!r.ok){$('fm2').textContent=r.message;$('sv').disabled=false;return}
   PIN=np;await load(true)};
 }}
async function load(fromLogin){
 try{
  const j=await call({action:'adminList'});
  if(!j.ok){if(j.error==='pin'||j.error==='locked'){PIN='';login(j.message);return}throw 0}
    DATA=j;draw();
 }catch(e){if(DATA)return;app.innerHTML='<div class="empty">Could not load. Check your internet and press Refresh.</div>';$('hb').hidden=false}
}
const hasSt=(c,...s)=>c.rows.some(r=>s.indexOf(r.status)>=0);
const inTab=(c,t)=>t==='all'||(t==='new'&&hasSt(c,'Requested'))||(t==='acc'&&hasSt(c,'Accepted'))||(t==='conf'&&hasSt(c,'Payment Submitted','Confirmed'))||(t==='exp'&&hasSt(c,'Expired'))||(t==='rej'&&hasSt(c,'Rejected','Cancelled','Time Taken'));
const ONLY={new:['Requested'],acc:['Accepted'],conf:['Payment Submitted','Confirmed'],exp:['Expired'],rej:['Rejected','Cancelled','Time Taken']};
function draw(){
 $('hb').hidden=false;
 const cs=DATA.clients,cnt=t=>cs.filter(c=>inTab(c,t)).length;
 const tabs=[['new','New'],['acc','Accepted'],['conf','Confirmed'],['exp','Expired'],['rej','Rejected'],['all','All']];
 let h='<div class="tabs">'+tabs.map(t=>'<button data-t="'+t[0]+'" class="'+(TAB===t[0]?'on':'')+'">'+t[1]+(t[0]==='all'?'':' <b>'+cnt(t[0])+'</b>')+'</button>').join('')+'</div>';
 if(MSG)h+='<div class="msg">'+esc(MSG)+'</div>';
 const list=cs.filter(c=>inTab(c,TAB));
 h+=list.length?list.map(c=>card(c,TAB)).join(''):'<div class="empty">Nothing here right now.</div>';
 app.innerHTML=h;
 app.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{TAB=b.dataset.t;MSG='';draw();window.scrollTo(0,0)});
 app.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>act(b));
 app.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{const t=b.dataset.copy;let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){try{const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();ok=document.execCommand('copy');x.remove()}catch(e2){}}b.textContent=ok?'Copied':'Copy failed';setTimeout(()=>{b.textContent='Copy'},1800)});
}
function sess(c,r){
 const now=DATA.now;const old=r.status==='Requested'&&r.alt&&new Date(r.date+'T'+r.start+':00+05:30').getTime()<now;let h='<div class="s"><b>'+esc(r.service)+'</b> · '+esc(r.mode)+' '+r.duration+' min <span class="chip '+sk(r.status)+'">'+esc(r.status)+'</span>'+(r.pending?'<span class="chip pend">email not sent</span>':'')+'<br>'+(old?'<span class="sm"><s>'+esc(fd(r.date))+', '+esc(ft(r.start))+'</s> (first choice, passed)</span><br><b class="alt">'+esc(fd(r.alt.date))+', '+esc(ft(r.alt.start))+'</b> <span class="sm">(alternative time)</span>':esc(fd(r.date))+', '+esc(ft(r.start)));
 if(r.place)h+='<br><span class="sm">'+esc(r.place)+'</span>';
 if(r.alt&&!old&&(r.status==='Requested'||r.status==='Accepted'))h+='<br><span class="sm">Alternative: '+esc(fd(r.alt.date))+', '+esc(ft(r.alt.start))+'</span>';
 if(r.hold&&!r.pending)h+='<br><span class="sm">Payment due by '+new Date(r.hold).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'})+' IST</span>';
 else if(r.status==='Accepted'&&r.pending)h+='<br><span class="sm">Slot kept. The 60 minutes start when you send the email.</span>';
 if(r.status==='Payment Submitted'||r.status==='Confirmed'){
  if(r.ref)h+='<br><span class="sm">Payment ref: <b>'+esc(r.ref)+'</b>'+(r.shot&&/^https?:/.test(r.shot)?' · <a href="'+esc(r.shot)+'" target="_blank" rel="noopener">View screenshot</a>':'')+'</span>';
 }
 if(r.closed&&['Rejected','Cancelled','Expired','Time Taken'].indexOf(r.status)>=0)h+='<br><span class="sm">'+esc(r.closed)+'</span>';
 const A=(a,l,cls)=>'<button class="b '+(cls||'')+'" data-a="'+a+'" data-id="'+esc(c.id)+'" data-row="'+r.row+'">'+l+'</button>';
 let b='';
 if(r.status==='Requested'){b=A('Accepted',old?'Accept alternative':'Accept')+A('Rejected','Reject','no')+(r.alt&&!old?A('alt','Use alternative','ghost'):'')}
 else if(r.status==='Accepted'){b=A('Rejected','Reject','no')+(r.alt?A('alt','Use alternative','ghost'):'')}
 else if(r.status==='Payment Submitted'){
  if(r.mname)h+=MN(r);if(r.mode==='Online')h+='<input class="z" id="z'+r.row+'" placeholder="Zoom link'+(DATA.zoomGeneral?' (blank = your general link)':'')+'" value="'+esc(r.zoom)+'" inputmode="url">';
  b=A('Confirmed','Confirm')+A('Cancelled','Cancel','no')}
 else if(r.status==='Confirmed'){if(r.mname)h+=MN(r);if(r.mode==='Online'&&r.zoom)h+='<br><span class="sm">Zoom: '+esc(r.zoom)+'</span>';b=A('Cancelled','Cancel','no')}
 else if(r.status==='Rejected'||r.status==='Time Taken'||r.status==='Expired'){const ms=x=>x?new Date(x.date+'T'+x.start+':00+05:30').getTime():0;if(r.status!=='Expired'||Math.max(ms(r),ms(r.alt))>DATA.now)b=A('Requested','Reopen','ghost')}
 return h+(b?'<div class="row-b">'+b+'</div>':'')+'</div>';
}
const MN=r=>'<div class="mn sm">Zoom meeting name: <b>'+esc(r.mname)+'</b> <button class="b ghost cpy" data-copy="'+esc(r.mname)+'">Copy</button></div>';
function card(c,tab){
 const first=String(c.name).split(' ')[0],pend=c.rows.some(r=>r.pending);
 let h='<div class="card"><div class="who"><div><b>'+esc(c.name)+'</b>'+(c.repeat?' <span class="sm">· repeat client</span>':'')+(c.flag?' <span class="chip">'+esc(c.flag)+'</span>':'')+'</div></div>';
 h+='<div class="sm">'+(c.forWhom?'Session for '+esc(c.forWhom)+(c.theirPhone?' (<a href="'+esc(c.theirWa)+'" target="_blank" rel="noopener">'+esc(c.theirPhone)+'</a>'+(c.share?', gets details':', no copy')+')':'')+' · ':'')+(c.wa?'<a href="'+esc(c.wa)+'" target="_blank" rel="noopener">WhatsApp</a> · ':'')+esc(c.email)+' · '+esc(String(c.created).slice(0,10))+'</div>';
 h+=c.rows.filter(r=>!ONLY[tab]||ONLY[tab].indexOf(r.status)>=0).map(r=>sess(c,r)).join('');
 if(pend)h+='<div class="s"><button class="b send" data-a="send" data-id="'+esc(c.id)+'">Send one email to '+esc(first)+'</button><div class="sm" style="margin-top:6px">Covers every session you have decided. Undecided ones are left out.</div></div>';
 return h+'</div>';
}
async function act(btn){
 if(BUSY)return;const a=btn.dataset.a,id=btn.dataset.id,row=+btn.dataset.row||0;
 if(a==='Rejected'&&!confirm('Reject this session?'))return;
 if(a==='Cancelled'&&!confirm('Cancel this session? The time will open again.'))return;
 const o={id,row};
 if(a==='send')o.action='adminSend';else if(a==='alt')o.action='adminAlt';else{o.action='adminStatus';o.status=a;const z=$('z'+row);if(z&&z.value.trim()){const v=z.value.trim();if(!/^https?:\/\//.test(v)){MSG='The Zoom link should start with https://';draw();return}o.zoom=v}}
 BUSY=true;document.querySelectorAll('.b').forEach(x=>x.disabled=true);
 try{const j=await call(o);MSG=j.message||(j.ok?'Done.':'Something went wrong.')}catch(e){MSG='Could not reach the server. Please try again.'}
 BUSY=false;await load();window.scrollTo(0,0);
}
$('rf').onclick=()=>{MSG='';load()};
$('lk').onclick=()=>{PIN='';DATA=null;login()};
setInterval(()=>{if(PIN&&DATA&&!BUSY&&document.visibilityState==='visible'&&!document.querySelector('input.z:focus'))load()},60000);
login();
})();
