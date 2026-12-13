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
const waPay=b=>'<p class="info" style="text-align:center">Dear Jignasu, thank you for choosing your session. Kindly click on &ldquo;Click to pay&rdquo;. A WhatsApp message will open, ready to send. Aja Bhūtātman will then share the payment details and the payment link with you, and your slot is confirmed once the payment is received.</p><a class="btn cta" id="clickpay" target="_blank" rel="noopener" href="https://wa.me/'+AJ.WHATSAPP+'?text='+encodeURIComponent(waMsg(b))+'">Click to pay</a>';
const payBox=b=>{if(!AJ.UPI_ID)return waPay(b);let h='<div class="sum"><b>How to pay</b><br>Pay the session amount with the QR code'+(AJ.UPI_ID?' or UPI ID <b>'+esc(AJ.UPI_ID)+'</b>':'')+' below. If you are not sure of the amount, please message on WhatsApp first.</div>'+
'<img class="qr" id="qr" src="'+esc(AJ.QR)+'" alt="Payment QR code" onerror="this.hidden=true;document.getElementById(\'noqr\').hidden=false">'+
'<p id="noqr" class="info" hidden style="text-align:center">The payment QR code is not available yet. Please email us or message us on WhatsApp for payment details.</p>'+
'<label>Payment reference (UTR or transaction ID) *<input id="ref" maxlength="40" autocomplete="off" placeholder="e.g. 4126 xxxx xxxx"></label>'+
'<p id="perr" role="alert" style="color:#9b2c3f;min-height:1.4em"></p><button class="btn" id="paid" type="button">I have paid</button>';return h};
let HOLD=null,TIMER=null;
const tick=()=>{const el=$('hold');if(!el||!HOLD)return;const s=Math.max(0,Math.round((HOLD-Date.now())/1000));el.textContent=s?'Your chosen time is kindly held for you for '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' minutes, so that no one else books it while you complete this step.':'The holding time has ended. If your chosen time is still free, you may continue with the payment.'};
const render=b=>{$('ptitle').textContent='Hello '+b.name+', your booking';const st=b.status;let h=summary(b);HOLD=null;
if(st==='Awaiting Payment'||st==='Approved'){
if(st==='Approved')h+='<p class="info">Aja Bhūtātman has approved your request. Please complete the payment below.</p>';
else if(b.holdUntil){HOLD=b.holdUntil;h+='<p class="hold" id="hold"></p>'}
h+=payBox(b)}
else if(st==='Awaiting Approval')h+='<p class="note">Your request has been received. Aja Bhūtātman will review it and you will get the payment details by email once it is approved.</p>'+wa('Hello, I have made a booking request for '+names(b)+'. Booking ID: '+ID);
else if(st==='Payment Submitted')h+='<p class="note">Thank you. Your payment details have been received. Your booking is confirmed after the payment is checked.</p>';
else if(st==='Confirmed'){h+='<p class="note"><strong>Your booking is confirmed.</strong></p>';if(b.zoom)h+='<p style="text-align:center">Zoom link: <a href="'+esc(b.zoom)+'" target="_blank" rel="noopener">'+esc(b.zoom)+'</a></p>'}
else h+='<p class="note">This booking is not active ('+esc(st)+'). Please email us or message us on WhatsApp for help.</p>'+wa('');
$('pbody').innerHTML=h;tick();clearInterval(TIMER);TIMER=setInterval(tick,1000);
const btn=$('paid');if(btn)btn.onclick=async()=>{const ref=$('ref').value.trim();if(!/^[A-Za-z0-9 -]{6,40}$/.test(ref)){$('perr').textContent='Please enter your payment reference (6 to 40 letters or numbers).';return}
btn.disabled=true;btn.textContent='Sending…';$('perr').textContent='';
try{const r=await fetch(AJ.API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'pay',id:ID,ref})});const j=await r.json();
if(j.ok){load();return}$('perr').textContent=j.error==='slot_taken'?'Sorry, this time was taken while your hold had ended. Please email us or message us on WhatsApp.':(j.message||'Could not send. Please try again.')}
catch(x){$('perr').textContent='Could not send. Please check your internet and try again.'}
btn.disabled=false;btn.textContent='I have paid'}};
const load=async()=>{if(!AJ.API||!ID){$('pbody').innerHTML='<p class="note">We could not find this booking. Please email us or message us on WhatsApp.</p>'+wa('');return}
try{const r=await fetch(AJ.API+'?action=booking&id='+encodeURIComponent(ID)+'&_='+Date.now());const j=await r.json();
if(!j.ok){$('pbody').innerHTML='<p class="note">We could not find this booking. Please email us or message us on WhatsApp.</p>'+wa('');return}render(j)}
catch(x){$('pbody').innerHTML='<p class="note">We could not load your booking. Please refresh, or email us or message us on WhatsApp.</p>'+wa('')}};
if(P.get('pdf')==='1'){try{const a=document.createElement('a');a.href='Tarot-Reading-Guidelines.pdf';a.download='Aja Bhutatman Tarot Guidelines.pdf';document.body.appendChild(a);a.click();a.remove()}catch(x){}
const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent='Your Reading Guidelines (PDF) has been downloaded to your device.';document.body.appendChild(t);t.onclick=()=>t.remove();setTimeout(()=>t.remove(),9000);
try{history.replaceState(null,'',location.pathname+'?id='+encodeURIComponent(ID))}catch(x){}}
load();
