/* Payment and status page. Reads the booking from the sheet by its private id. */
const $=i=>document.getElementById(i),AJ=window.AJA;
const P=new URLSearchParams(location.search),ID=P.get('id')||'';
const esc=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const fmtDate=ds=>{const [y,m,d]=ds.split('-').map(Number);return new Date(Date.UTC(y,m-1,d)).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})};
const fmtTime=t=>{const [h,m]=t.split(':').map(Number);return ((h+11)%12+1)+':'+String(m).padStart(2,'0')+' '+(h<12?'am':'pm')};
const wa=t=>'<a class="btn cta" target="_blank" rel="noopener" href="https://wa.me/'+AJ.WHATSAPP+(t?'?text='+encodeURIComponent(t):'')+'">Message on WhatsApp</a><a class="btn cta alt" href="mailto:'+AJ.EMAIL+'">Email us</a>';
const summary=b=>'<div class="sum">'+b.rows.map(r=>'<div><b>'+esc(r.service)+'</b> · '+(r.mode==='Online'?'Online (Zoom)':'Offline (in person)')+'<br>'+fmtDate(r.date)+', '+fmtTime(r.start)+' IST · '+r.duration+' minutes'+(r.alt&&(['Requested','QR Requested'].includes(b.status))?'<br><small>Alternative: '+fmtDate(r.alt.date)+', '+fmtTime(r.alt.start)+' IST</small>':'')+'</div>').join('')+'</div>';
const names=b=>[...new Set(b.rows.map(r=>r.service))].join(', ');
const waMsg=b=>'Hello Aja, this is '+(b.booker||b.name)+'.\nI would like to book:\n'+b.rows.map(r=>'- '+r.service+', '+(r.mode==='Online'?'Online':'In person')+', '+fmtDate(r.date)+', '+fmtTime(r.start)+' IST, '+r.duration+' min').join('\n')+(b.forWhom==='Someone else'?'\nSession for: '+b.name+(b.rel?' ('+b.rel+')':''):'')+'\nPlease share the payment details and link.\nBooking ID: '+ID;
const OFFNOTE='For an in-person (offline) session, all travel and related expenses (conveyance, food, stay and anything else the visit needs) are to be borne solely by you, the Jignasu. Aja Bhūtātman does not bear any cost for an offline session.';
const bookTxt=b=>'Booking with Aja Bhūtātman\n'+b.rows.map(r=>'- '+r.service+', '+(r.mode==='Online'?'Online (Zoom)':'In person')+', '+fmtDate(r.date)+', '+fmtTime(r.start)+' IST, '+r.duration+' min').join('\n')+'\nBooked by: '+(b.booker||b.name)+'\nBooking ID: '+ID;
const payTxt=b=>{const q=b.quote||{},p=b.pay||{items:[]};return 'Payment details for the booking '+ID+'\nTotal: '+(q.totalText||'')+'\n'+p.items.map(i=>i[0]+': '+i[1]).join('\n')+'\nAfter paying, the booker submits the payment reference on the booking page. The session is confirmed only after the payment is received.'};
const digits=t=>{let d=String(t||'').replace(/\D/g,'');if(d.length===10)d='91'+d;return d};
const shareBtns=(b,list)=>{if(b.forWhom!=='Someone else')return '';const ph=digits(b.theirPhone),em=b.theirEmail||'';
const one=(label,txt)=>'<a class="btn cta alt" target="_blank" rel="noopener" href="https://wa.me/'+ph+'?text='+encodeURIComponent(txt)+'">'+label+' on WhatsApp</a>'+(em?'<a class="btn cta alt" href="mailto:'+esc(em)+'?subject='+encodeURIComponent('Booking with Aja Bhūtātman')+'&body='+encodeURIComponent(txt)+'">'+label+' by email</a>':'');
return '<div class="sum"><b>Share with '+esc(b.name)+'</b>'+(ph||em?'':'<br><small>Their phone or email was not added, so WhatsApp will let you choose a contact.</small>')+'</div>'+list.map(x=>one(x[0],x[1])).join('')};
const moneyBox=b=>{const q=b.quote;if(!q)return '';return '<div class="sum"><b>Price</b>'+q.lines.map(l=>'<div>'+esc(l.service)+' ('+l.duration+' min)<br><span style="opacity:.85">'+esc(l.text)+'</span></div>').join('')+'<div style="border-top:1px solid rgba(94,42,77,.25);margin-top:6px;padding-top:6px"><b>Total: '+esc(q.totalText)+'</b></div></div>'};
const offBox=b=>b.rows.some(r=>r.mode==='Offline')?'<p class="info"><b>About the offline session.</b> '+OFFNOTE+'</p>':'';
const altLine=b=>'';
const payBox=b=>{const p=b.pay;let h=moneyBox(b)+offBox(b);
if(p&&p.items.length){h+='<div class="sum"><b>Payment details</b>'+p.items.map(i=>'<div>'+esc(i[0])+': <b>'+(/^https?:/.test(i[1])?'<a href="'+esc(i[1])+'" target="_blank" rel="noopener">'+esc(i[1])+'</a>':esc(i[1]))+'</b></div>').join('')+(p.note?'<div>'+esc(p.note)+'</div>':'')+'</div>'}
h+='<label>Payment reference ID (UTR / transaction ID) *<input id="ref" maxlength="40" autocomplete="off" placeholder="e.g. 4126 xxxx xxxx"></label><label>Screenshot of payment (optional)<input id="shot" type="file" accept="image/*"></label><p id="perr" role="alert" style="color:#9b2c3f;min-height:1.4em"></p><button class="btn" id="paid" type="button">Confirm Payment</button>';
h+=shareBtns(b,[['Share booking details',bookTxt(b)]]);return h};
const shrink=f=>new Promise(res=>{const im=new Image(),u=URL.createObjectURL(f);im.onload=()=>{const k=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.7))};im.onerror=()=>res('');im.src=u});
let HOLD=null,TIMER=null;
const tick=()=>{const el=$('hold');if(!el||!HOLD)return;const s=Math.max(0,Math.round((HOLD-Date.now())/1000));el.textContent=s?'Your slot is held for '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' more minutes. Please pay within this time.':'The holding time has ended and the slot may have opened for others. Please message Aja on WhatsApp.'};
const render=b=>{$('ptitle').textContent=b.status==='Awaiting Payment'?'Confirm your payment':(b.status==='Requested'||b.status==='QR Requested'||b.status==='Awaiting Approval')?'Thank you, '+b.name:'Hello '+b.name+', your booking';const st=b.status;let h=summary(b)+altLine(b);HOLD=null;
if(st==='Awaiting Payment'||st==='Approved'){
if(st==='Approved')h+='<p class="info">Aja Bhūtātman has approved your request. Please complete the payment below.</p>';
else if(b.holdUntil){HOLD=b.holdUntil;h+='<p class="hold" id="hold"></p>'}
h+=payBox(b)}
else if(st==='Requested'||st==='Awaiting Approval'){h+=moneyBox(b)+offBox(b)+'<p id="qerr" role="alert" style="color:#9b2c3f;min-height:1.4em;text-align:center"></p><div style="text-align:center"><button class="btn" id="qrbtn" type="button">Proceed to Pay</button></div>'}
else if(st==='QR Requested')h+=moneyBox(b)+'<p class="note">Your payment QR will be shared with you shortly.</p>'+wa('Hello, I have asked for the payment QR for '+names(b)+'. Booking ID: '+ID)
else if(st==='Time Taken')h+='<p class="note">Sorry, the time you chose has been taken by another session. Please choose another date and time.</p><p style="text-align:center"><a class="btn" href="book.html">Choose another time</a></p>'
else if(st==='Payment Submitted')h+='<p class="note">Thank you. Your payment confirmation has been received. Your booking is confirmed after Aja Bhūtātman checks the payment.</p>';
else if(st==='Confirmed'){h+='<p class="note"><strong>Your booking is confirmed.</strong></p>';if(b.zoom){h+='<p style="text-align:center">Zoom link: <a href="'+esc(b.zoom)+'" target="_blank" rel="noopener">'+esc(b.zoom)+'</a></p>'+shareBtns(b,[['Share Zoom link',bookTxt(b)+'\nZoom link: '+b.zoom]])}}
else if(st==='Expired')h+='<p class="note">The holding time for this booking has ended. If you have already paid, please message Aja Bhūtātman on WhatsApp. Otherwise you can book again.</p>'+wa('Hello, my booking ('+ID+') shows as expired.');
else h+='<p class="note">This booking is not active ('+esc(st)+'). Please email us or message us on WhatsApp for help.</p>'+wa('');
$('pbody').innerHTML=h;tick();clearInterval(TIMER);TIMER=setInterval(tick,1000);
const btn=$('paid');if(btn)btn.onclick=async()=>{const ref=$('ref').value.trim();if(!/^[A-Za-z0-9 -]{6,40}$/.test(ref)){$('perr').textContent='Please enter your payment reference (6 to 40 letters or numbers).';return}
btn.disabled=true;btn.textContent='Sending…';$('perr').textContent='';
try{let shot='';const fl=$('shot').files[0];if(fl)shot=await shrink(fl);
const r=await fetch(AJ.API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'pay',id:ID,ref,shot})});const j=await r.json();
if(j.ok){load();return}$('perr').textContent=j.error==='slot_taken'?'Sorry, this time was taken after your hold had ended. Please email us.':(j.message||'Could not send. Please try again.')}
catch(x){$('perr').textContent='Could not send. Please check your internet and try again.'}
btn.disabled=false;btn.textContent='Confirm Payment'};
const qb=$('qrbtn');if(qb)qb.onclick=async()=>{qb.disabled=true;qb.textContent='Sending…';$('qerr').textContent='';try{const r=await fetch(AJ.API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'qr',id:ID})});const j=await r.json();if(j.ok){load();return}$('qerr').textContent=j.message||'Could not send. Please try again.'}catch(x){$('qerr').textContent='Could not send. Please check your internet and try again.'}qb.disabled=false;qb.textContent='Proceed to Pay'};
};
const load=async()=>{if(!AJ.API||!ID){$('pbody').innerHTML='<p class="note">We could not find this booking. Please email us or message us on WhatsApp.</p>'+wa('');return}
try{const r=await fetch(AJ.API+'?action=booking&id='+encodeURIComponent(ID)+'&_='+Date.now());const j=await r.json();
if(!j.ok){$('pbody').innerHTML='<p class="note">We could not find this booking. Please email us or message us on WhatsApp.</p>'+wa('');return}render(j)}
catch(x){$('pbody').innerHTML='<p class="note">We could not load your booking. Please refresh, or email us or message us on WhatsApp.</p>'+wa('')}};
if(P.get('pdf')==='1'){try{const a=document.createElement('a');a.href='Tarot-Reading-Guidelines.pdf';a.download='Aja Bhutatman Tarot Guidelines.pdf';document.body.appendChild(a);a.click();a.remove()}catch(x){}
const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent='Your Reading Guidelines (PDF) has been downloaded to your device.';document.body.appendChild(t);t.onclick=()=>t.remove();setTimeout(()=>t.remove(),9000);
try{history.replaceState(null,'',location.pathname+'?id='+encodeURIComponent(ID))}catch(x){}}
load();
