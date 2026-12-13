/* Payment and status page. Reads the booking from the sheet by its private id. */
const $=i=>document.getElementById(i),AJ=window.AJA;
const P=new URLSearchParams(location.search),ID=P.get('id')||'';
const esc=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const fmtDate=ds=>{const [y,m,d]=ds.split('-').map(Number);return new Date(Date.UTC(y,m-1,d)).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})};
const fmtTime=t=>{const [h,m]=t.split(':').map(Number);return ((h+11)%12+1)+':'+String(m).padStart(2,'0')+' '+(h<12?'am':'pm')};
const wa=t=>'<a class="btn cta" target="_blank" rel="noopener" href="https://wa.me/'+AJ.WHATSAPP+(t?'?text='+encodeURIComponent(t):'')+'">Message on WhatsApp</a><a class="btn cta alt" href="mailto:'+AJ.EMAIL+'">Email us</a>';
const summary=b=>'<div class="sum">'+b.rows.map(r=>'<div><b>'+esc(r.service)+'</b> · '+(r.mode==='Online'?'Online (Zoom)':'Offline (in person)')+'<br>'+fmtDate(r.date)+', '+fmtTime(r.start)+' IST · '+r.duration+' minutes</div>').join('')+'</div>';
const names=b=>[...new Set(b.rows.map(r=>r.service))].join(', ');
const waMsg=b=>'Hello Aja, this is '+(b.booker||b.name)+'.\nI would like to book:\n'+b.rows.map(r=>'- '+r.service+', '+(r.mode==='Online'?'Online':'In person')+', '+fmtDate(r.date)+', '+fmtTime(r.start)+' IST, '+r.duration+' min').join('\n')+(b.forWhom==='Someone else'?'\nSession for: '+b.name+(b.rel?' ('+b.rel+')':''):'')+'\nPlease share the payment details and link.\nBooking ID: '+ID;
const OFFNOTE='For an in-person (offline) session, all travel and related expenses (conveyance, food, stay and anything else the visit needs) are to be borne solely by you, the Jignasu. Aja Bhūtātman does not bear any cost for an offline session.';
const bookTxt=b=>'Booking with Aja Bhūtātman\n'+b.rows.map(r=>'- '+r.service+', '+(r.mode==='Online'?'Online (Zoom)':'In person')+', '+fmtDate(r.date)+', '+fmtTime(r.start)+' IST, '+r.duration+' min').join('\n')+'\nBooked by: '+(b.booker||b.name)+'\nBooking ID: '+ID;
const payTxt=b=>{const q=b.quote||{},p=b.pay||{items:[]};return 'Payment details for the booking '+ID+'\nTotal: '+(q.totalText||'')+'\n'+p.items.map(i=>i[0]+': '+i[1]).join('\n')+'\nAfter paying, please send the payment reference to Aja on WhatsApp +'+AJ.WHATSAPP+' or ajabhutatman@gmail.com. The session is confirmed only after the payment is received.'};
const digits=t=>{let d=String(t||'').replace(/\D/g,'');if(d.length===10)d='91'+d;return d};
const shareBtns=(b,list)=>{if(b.forWhom!=='Someone else')return '';const ph=digits(b.theirPhone),em=b.theirEmail||'';
const one=(label,txt)=>'<a class="btn cta alt" target="_blank" rel="noopener" href="https://wa.me/'+ph+'?text='+encodeURIComponent(txt)+'">'+label+' on WhatsApp</a>'+(em?'<a class="btn cta alt" href="mailto:'+esc(em)+'?subject='+encodeURIComponent('Booking with Aja Bhūtātman')+'&body='+encodeURIComponent(txt)+'">'+label+' by email</a>':'');
return '<div class="sum"><b>Share with '+esc(b.name)+'</b>'+(ph||em?'':'<br><small>Their phone or email was not added, so WhatsApp will let you choose a contact.</small>')+'</div>'+list.map(x=>one(x[0],x[1])).join('')};
const moneyBox=b=>{const q=b.quote;if(!q)return '';return '<div class="sum"><b>Price</b>'+q.lines.map(l=>'<div>'+esc(l.service)+' ('+l.duration+' min)<br><span style="opacity:.85">'+esc(l.text)+'</span></div>').join('')+'<div style="border-top:1px solid rgba(94,42,77,.25);margin-top:6px;padding-top:6px"><b>Total: '+esc(q.totalText)+'</b></div></div>'};
const payBox=b=>{const p=b.pay;let h=moneyBox(b);if(b.rows.some(r=>r.mode==='Offline'))h+='<p class="info"><b>About the offline session.</b> '+OFFNOTE+'</p>';
if(p&&p.items.length){h+='<div class="sum"><b>Payment details</b>'+p.items.map(i=>'<div>'+esc(i[0])+': <b>'+(/^https?:/.test(i[1])?'<a href="'+esc(i[1])+'" target="_blank" rel="noopener">'+esc(i[1])+'</a>':esc(i[1]))+'</b></div>').join('')+(p.note?'<div>'+esc(p.note)+'</div>':'')+'</div>';
if(p.qr)h+='<img class="qr" src="'+esc(p.qr)+'" alt="Payment QR code" onerror="this.hidden=true">'}
else h+='<p class="info" style="text-align:center">Aja Bhūtātman will share the payment details with you shortly on email or WhatsApp.</p>';
h+='<div class="sum"><b>What next</b><div>1. Pay using any of the details above.</div><div>2. Send the payment reference ID to Aja by email or on WhatsApp (buttons below).</div><div>3. Your session is confirmed only after Aja Bhūtātman confirms that the payment is received. The Zoom link follows then.</div><div>4. Your slot is kept for '+15+' minutes only. If the payment is not made in time, the slot opens again for others.</div></div>';
const m='Hello Aja, I have made the payment.\nBooking ID: '+ID+'\nName: '+(b.booker||b.name)+'\nPayment reference: ';
h+='<a class="btn cta" target="_blank" rel="noopener" href="https://wa.me/'+AJ.WHATSAPP+'?text='+encodeURIComponent(m)+'">Send payment reference on WhatsApp</a><a class="btn cta alt" href="mailto:'+AJ.EMAIL+'?subject='+encodeURIComponent('Payment reference - '+ID)+'&body='+encodeURIComponent(m)+'">Send payment reference by email</a>';
h+=shareBtns(b,[['Share booking details',bookTxt(b)],['Share payment details',bookTxt(b)+'\n\n'+payTxt(b)]]);return h};
let HOLD=null,TIMER=null;
const tick=()=>{const el=$('hold');if(!el||!HOLD)return;const s=Math.max(0,Math.round((HOLD-Date.now())/1000));el.textContent=s?'Your slot is held for '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' more minutes. Please pay within this time.':'The holding time has ended and the slot may have opened for others. Please message Aja on WhatsApp, or book again.'};
const render=b=>{$('ptitle').textContent='Hello '+b.name+', your booking';const st=b.status;let h=summary(b);HOLD=null;
if(st==='Awaiting Payment'||st==='Approved'){
if(st==='Approved')h+='<p class="info">Aja Bhūtātman has approved your request. Please complete the payment below.</p>';
else if(b.holdUntil){HOLD=b.holdUntil;h+='<p class="hold" id="hold"></p>'}
h+=payBox(b)}
else if(st==='Awaiting Approval')h+='<p class="note">Your request has been received. Aja Bhūtātman will review it and you will get the payment details by email once it is approved.</p>'+wa('Hello, I have made a booking request for '+names(b)+'. Booking ID: '+ID);
else if(st==='Payment Submitted')h+='<p class="note">Thank you. Your payment details have been received. Your booking is confirmed after the payment is checked.</p>';
else if(st==='Confirmed'){h+='<p class="note"><strong>Your booking is confirmed.</strong></p>';if(b.zoom){h+='<p style="text-align:center">Zoom link: <a href="'+esc(b.zoom)+'" target="_blank" rel="noopener">'+esc(b.zoom)+'</a></p>'+shareBtns(b,[['Share Zoom link',bookTxt(b)+'\nZoom link: '+b.zoom]])}}
else h+='<p class="note">This booking is not active ('+esc(st)+'). Please email us or message us on WhatsApp for help.</p>'+wa('');
$('pbody').innerHTML=h;tick();clearInterval(TIMER);TIMER=setInterval(tick,1000);
};
const load=async()=>{if(!AJ.API||!ID){$('pbody').innerHTML='<p class="note">We could not find this booking. Please email us or message us on WhatsApp.</p>'+wa('');return}
try{const r=await fetch(AJ.API+'?action=booking&id='+encodeURIComponent(ID)+'&_='+Date.now());const j=await r.json();
if(!j.ok){$('pbody').innerHTML='<p class="note">We could not find this booking. Please email us or message us on WhatsApp.</p>'+wa('');return}render(j)}
catch(x){$('pbody').innerHTML='<p class="note">We could not load your booking. Please refresh, or email us or message us on WhatsApp.</p>'+wa('')}};
if(P.get('pdf')==='1'){try{const a=document.createElement('a');a.href='Tarot-Reading-Guidelines.pdf';a.download='Aja Bhutatman Tarot Guidelines.pdf';document.body.appendChild(a);a.click();a.remove()}catch(x){}
const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent='Your Reading Guidelines (PDF) has been downloaded to your device.';document.body.appendChild(t);t.onclick=()=>t.remove();setTimeout(()=>t.remove(),9000);
try{history.replaceState(null,'',location.pathname+'?id='+encodeURIComponent(ID))}catch(x){}}
load();
