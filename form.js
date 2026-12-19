/* Booking form: details, birth place, signs and phone rules kept from the earlier single page.
   New: service choice, per-service slots from the booking sheet, offline terms, payment hand-off. */
const $=i=>document.getElementById(i),f=$('f');
const AJA=window.AJA||{};
const REACH='<a href="mailto:'+AJA.EMAIL+'">email us</a> or <a href="https://wa.me/'+AJA.WHATSAPP+'" target="_blank" rel="noopener">message us on WhatsApp</a>';
const local=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);
const fail=(id,t)=>{$('err').textContent=t;const e=$({dob:'dobD',tob:'tobH'}[id]||id);if(e)e.focus()};
const esc=t=>t.replace(/&/g,'&amp;');
const opts=(l,first)=>(first?'<option value="">'+first+'</option>':'')+l.map(x=>'<option>'+esc(x)+'</option>').join('');
$('code').innerHTML=C.map((c,i)=>'<option value="'+i+'">'+c[0]+' (+'+c[1]+')</option>').join('')+'<option value="x">Code not listed</option>';
const rule=()=>C[$('code').value];
const setPhone=()=>{const r=rule(),p=$('phone');p.value='';p.maxLength=r?r[3]:16;p.inputMode=r?'numeric':'tel';p.placeholder=r?(r[2]===r[3]?r[2]:r[2]+'-'+r[3])+' digits':'+code and number';
$('hint').textContent=!r?'Other country: enter + country code and number (8 to 15 digits).':r[0]+': enter '+(r[2]===r[3]?'exactly '+r[2]:r[2]+' to '+r[3])+' digits'+(r[1]===91?', starting with 6, 7, 8 or 9.':', without the leading 0.')};
$('code').onchange=setPhone;setPhone();
$('phone').addEventListener('input',e=>{const p=e.target;p.value=rule()?p.value.replace(/\D/g,''):p.value.replace(/[^\d+]/g,'').replace(/(?!^)\+/g,'')});
const text=(n,h)=>'<input name="'+n+'" required maxlength="60" placeholder="'+h+'">';
const pick=(n,l)=>'<select name="'+n+'" id="s'+n+'" required>'+opts(l,'Select '+n.toLowerCase())+'</select>';
const NL='Other (not listed)';
const norm=t=>t.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/\s+/g,' ').trim();
const findC=t=>W.find(w=>w[0].some(n=>norm(n)===norm(t)));
const val=n=>{const e=[...f.querySelectorAll('[name="'+n+'"]')].find(x=>x.value!==NL&&x.value!=='Other city');return e?e.value.trim():''};
const curC=()=>findC($('country').value===NL?val('Country'):$('country').value);
const list=(id,l)=>'<datalist id="'+id+'">'+l.map(x=>'<option value="'+x.replace(/&/g,'&amp;').replace(/"/g,'&quot;')+'">').join('')+'</datalist>';
const extra=(box,name,label,hint,dl)=>{$(box).innerHTML='<label>'+label+' *'+(dl?text(name,hint).replace('<input','<input list="dl'+box+'" autocomplete="off"')+list('dl'+box,dl):text(name,hint))+'</label>';return $(box).querySelector('input')};
/* city suggestions (OpenStreetMap), limited to the chosen country and state; the visitor can always type their own city */
const qa=t=>String(t).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const cityAC=inp=>{if(!inp)return inp;let dl=document.getElementById('dlcity');if(!dl){dl=document.createElement('datalist');dl.id='dlcity';document.body.appendChild(dl)}
inp.setAttribute('list','dlcity');inp.setAttribute('autocomplete','off');let tm,n=0;
inp.addEventListener('input',()=>{clearTimeout(tm);const v=inp.value.trim();if(v.length<3){dl.innerHTML='';return}
tm=setTimeout(async()=>{const my=++n,cs=$('country').value===NL?val('Country'):$('country').value,ss=$('sState')?($('sState').value===NL?val('State'):$('sState').value):'';
try{const r=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=8&featuretype=settlement&accept-language=en&q='+encodeURIComponent([v,ss,cs].filter(Boolean).join(', ')));if(!r.ok||my!==n)return;const a=await r.json(),seen={};
dl.innerHTML=a.map(x=>{const d=x.address||{},nm=d.city||d.town||d.village||d.municipality||d.hamlet||x.name,reg=d.state||d.county||'';if(!nm||seen[nm+reg])return'';seen[nm+reg]=1;return'<option value="'+qa(nm)+'" label="'+qa(nm+(reg?', '+reg:''))+'">'}).join('')}catch(e){}},450)});return inp};
const cityFor=()=>{$('otherbox').innerHTML='';$('stother').innerHTML='';const st=$('sState'),g=G[$('country').value];
if(st&&!st.value){$('citybox').innerHTML=pick('City',[]);return}
if(st&&st.value===NL){const c=curC();extra('stother','State','Type your state or province','Your state',c?c[1]:[]).focus()}
const l=g&&st&&g[st.value];
if(!l||!l.length){$('citybox').innerHTML=text('City','Start typing your city');cityAC($('citybox').querySelector('input'));return}
$('citybox').innerHTML=pick('City',l.concat('Other city'));
$('sCity').onchange=()=>{$('otherbox').innerHTML='';if($('sCity').value==='Other city')cityAC(extra('otherbox','City','Enter your city name','Your city')).focus()}};
const setStates=l=>{$('stbox').innerHTML=l?pick('State',l):text('State','Type your state or province');if(l)$('sState').onchange=cityFor;cityFor()};
const stateFor=()=>{$('cbox').innerHTML='';const v=$('country').value;
if(v===NL){const i=extra('cbox','Country','Type your country name','Start typing',W.map(w=>w[0][0]));$('stbox').innerHTML=pick('State',[]);$('sState').onchange=cityFor;cityFor();
let last;i.oninput=()=>{const c=findC(i.value);if(c===last)return;last=c;if(!c){$('stbox').innerHTML=pick('State',[]);$('sState').onchange=cityFor;cityFor();return}setStates(c[1].length?c[1]:null)};i.focus();return}
setStates(v?Object.keys(G[v]).concat(NL):[])};
$('country').innerHTML=opts(C.map(c=>c[0]).concat(NL),'Select country');
$('country').onchange=stateFor;stateFor();
$('area').onchange=()=>{$('areabox').innerHTML='';if($('area').value==='Other')extra('areabox','Question area','Tell us your question area','e.g. Education, travel')};

const PN={};Object.keys(PL).forEach(k=>PN[norm(k)]=k);
const PK=Object.keys(PL);
const pobFind=t=>{const n=norm(t);if(!n)return null;if(PN[n])return PN[n];const c=PK.filter(k=>norm(k.split(',')[0])===n);return c[0]||null};
const pobSuggest=()=>{const n=norm($('pob').value);if(!n){$('pobl').innerHTML='';return}const a=PK.filter(k=>norm(k).startsWith(n)),b=PK.filter(k=>!norm(k).startsWith(n)&&norm(k).includes(n));
$('pobl').innerHTML=a.concat(b).slice(0,8).map(k=>'<div class="sg" data-k="'+esc(k)+'">'+esc(k)+'</div>').join('')};
$('pob').addEventListener('input',pobSuggest);
$('pobl').addEventListener('pointerdown',e=>{const k=e.target.dataset&&e.target.dataset.k;if(!k)return;e.preventDefault();$('pob').value=k;$('pobl').innerHTML='';calc()});
$('pob').addEventListener('blur',()=>setTimeout(()=>{$('pobl').innerHTML='';const k=pobFind($('pob').value);if(k){$('pob').value=k;calc()}},200));
const AGE={"South Korea":19,"Korea, Republic of":19,"Thailand":20,"New Zealand":20,"Singapore":21,"Bahrain":21,"Kuwait":21,"Algeria":19,"Cameroon":21,"Chad":21,"Egypt":21,"Eswatini":21,"Honduras":21,"Lesotho":21,"Madagascar":21,"Mozambique":21,"Côte d'Ivoire":21,"Samoa":21,"Grenada":21,"Gabon":21,"Namibia":21},AGEN={};
Object.keys(AGE).forEach(k=>AGEN[norm(k)]=AGE[k]);
const CA19=['british columbia','new brunswick','newfoundland and labrador','northwest territories','nova scotia','nunavut','yukon'];
const minAge=()=>{const c=$('country').value===NL?val('Country'):$('country').value,cc=findC(c),names=(cc?cc[0]:[c]).map(norm),st=norm(val('State'));let a=18;
names.forEach(n=>{if(AGEN[n])a=Math.max(a,AGEN[n]);if(n==='canada'&&CA19.includes(st))a=Math.max(a,19);if((n==='united states'||n==='united states of america')&&(st==='alabama'||st==='nebraska'))a=Math.max(a,19);if((n==='united states'||n==='united states of america')&&st==='mississippi')a=Math.max(a,21)});return a};
const ageMax=a=>{const d=new Date(),t=new Date(d.getFullYear()-a,d.getMonth(),d.getDate());if(t.getMonth()!==d.getMonth())t.setDate(0);return local(t).slice(0,10)};
const updateDob=()=>{const a=minAge(),c=$('country').value===NL?val('Country'):$('country').value;$('dob').max=ageMax(a);
$('dobhint').textContent=c?'You must be at least '+a+' years old to book (age of majority for '+(val('State')&&a>18&&['Canada','United States'].includes(c)?val('State')+', ':'')+c+').':'You must be at least 18 years old to book. The limit may be higher in some countries.'};
updateDob();
const SG=[["Aries","Mesha","♈"],["Taurus","Vrishabha","♉"],["Gemini","Mithuna","♊"],["Cancer","Karka","♋"],["Leo","Simha","♌"],["Virgo","Kanya","♍"],["Libra","Tula","♎"],["Scorpio","Vrishchika","♏"],["Sagittarius","Dhanu","♐"],["Capricorn","Makara","♑"],["Aquarius","Kumbha","♒"],["Pisces","Meena","♓"]];
const A=(()=>{const r=Math.PI/180,m=(a,n)=>((a%n)+n)%n,sn=d=>Math.sin(d*r),cs=d=>Math.cos(d*r);
const MT=[[0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],[0,1,0,0,-185116],[0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],[2,0,1,0,53322],[2,-1,0,0,45758],[0,1,-1,0,-40923],[1,0,0,0,-34720],[0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],[0,0,1,-2,10980],[4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],[2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],[2,0,2,0,3994],[4,0,0,0,3861],[2,0,-3,0,3665],[0,1,-2,0,-2689],[2,0,-1,2,-2602],[2,-1,-2,0,2390],[1,0,1,0,-2348],[2,-2,0,0,2236],[0,1,2,0,-2120],[0,2,0,0,-2069],[2,-2,-1,0,2048],[2,0,1,-2,-1773],[2,0,0,2,-1595],[4,-1,-1,0,1215],[0,0,2,2,-1110],[3,0,-1,0,-892],[2,1,1,0,-810],[4,-1,-2,0,759],[0,2,-1,0,-713],[2,2,-1,0,-700],[2,1,-2,0,691],[2,-1,0,-2,596],[4,0,1,0,549],[0,0,4,0,537],[4,-1,0,0,520],[1,0,-2,0,-487]];
return{jd:ms=>ms/864e5+2440587.5,
sun:J=>{const T=(J-2451545)/36525,L0=280.46646+36000.76983*T,M=357.52911+35999.05029*T,C=(1.914602-.004817*T)*sn(M)+.019993*sn(2*M)+.000289*sn(3*M),O=125.04-1934.136*T;return m(L0+C-.00569-.00478*sn(O),360)},
moon:J=>{const T=(J-2451545)/36525,L=218.3164477+481267.88123421*T,D=297.8501921+445267.1114034*T,M=357.5291092+35999.0502909*T,P=134.9633964+477198.8675055*T,F=93.272095+483202.0175233*T,E=1-.002516*T-7.4e-6*T*T,A1=119.75+131.849*T,A2=53.09+479264.29*T;let s=0;
for(const[d,mm,p,f,c]of MT)s+=c*(mm?Math.pow(E,Math.abs(mm)):1)*sn(d*D+mm*M+p*P+f*F);
s+=3958*sn(A1)+1962*sn(L-F)+318*sn(A2);const O=125.04452-1934.136261*T;return m(L+s/1e6-.00478*sn(O)-.00036*sn(2*(280.4665+36000.7698*T)),360)},
asc:(J,lat,lon)=>{const T=(J-2451545)/36525,th=m(280.46061837+360.98564736629*(J-2451545)+3.87933e-4*T*T+lon,360),e=23.4392911-.0130042*T;return m(Math.atan2(cs(th),-(sn(th)*cs(e)+Math.tan(lat*r)*sn(e)))/r,360)},
ayan:J=>23.8531+(J-2451545)/36525*100*.013969,m}})();
const offs=(t,tz)=>{const p={};new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric'}).formatToParts(new Date(t)).forEach(x=>p[x.type]=x.value);return Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second)-Math.floor(t/1000)*1000};
const toUtc=(ds,hh,mm,tz)=>{const [y,mo,d]=ds.split('-').map(Number),g=Date.UTC(y,mo-1,d,hh,mm);if(!tz)return g;let t=g-offs(g,tz);t=g-offs(t,tz);return t};
let SGOUT=null;
const calc=()=>{const ds=$('dob').value,box=$('signs');SGOUT=null;
if(!ds||ds>$('dob').max||ds<'1930-01-01'){box.hidden=true;return}
const pk=pobFind($('pob').value),pl=pk?PL[pk]:null,tm=$('tob').value,tz=pl?pl[2]:null;
let t0,t1;
if(tm){const [h,mi]=tm.split(':').map(Number);t0=t1=toUtc(ds,h,mi,tz)}else{t0=toUtc(ds,0,0,tz);t1=toUtc(ds,23,59,tz)}
const J0=A.jd(t0),J1=A.jd(t1),res={};
const at=(f,J)=>A.m(f(J),360),sid=(v,J)=>A.m(v-A.ayan(J),360);
const names=(a,b,vedic)=>{const i=Math.floor(a/30),j=Math.floor(b/30),x=SG[i],y=SG[j];const f=z=>vedic?z[2]+' '+z[1]+' ('+z[0]+')':z[2]+' '+z[0];return i===j?f(x):f(x)+' or '+f(y)};
const row=(label,fn)=>{const a=at(fn,J0),b=at(fn,J1);return[label,names(a,b,false),names(sid(a,J0),sid(b,J1),true)]};
const rows=[row('Sun ☉',A.sun),row('Moon ☽',A.moon)];
let ris;if(tm&&pl){const a=A.asc(J0,pl[0],pl[1]);ris=['Rising ↑',names(a,a,false),names(sid(a,J0),sid(a,J0),true)]}else ris=['Rising ↑','Needs birth time and place','Needs birth time and place'];
rows.push(ris);
const exact=tm&&pl;
box.hidden=false;
box.innerHTML='<h3>Your signs ✨</h3><table><tr><th></th><th>Western</th><th>Vedic</th></tr>'+rows.map(r=>'<tr><td><b>'+r[0]+'</b></td><td>'+esc(r[1])+'</td><td>'+esc(r[2])+'</td></tr>').join('')+'</table><small class="sm">'+(exact?'Calculated from your birth date, time and place.':'Add your birth time and place for exact Moon and Rising signs.')+' Western = tropical zodiac; Vedic = sidereal (Lahiri).</small>';
SGOUT=rows.map(r=>r[0].replace(/ [^ ]*$/,'')+': Western '+r[1]+' | Vedic '+r[2])};
$('dob').addEventListener('change',()=>{updateDob();if($('dob').value>$('dob').max){$('err').textContent='You must be at least '+minAge()+' years old to book. Please check your date of birth.';clearDob()}else if($('err').textContent.startsWith('You must be at least'))$('err').textContent='';calc()});
f.addEventListener('input',e=>{if(e.target.id!=='dob'){updateDob();calc()}});
f.addEventListener('change',e=>{if(e.target.id!=='dob'){updateDob();if($('dob').value&&$('dob').value>$('dob').max){clearDob();$('err').textContent='Date of birth cleared: the age limit for this country is '+minAge()+'+. Please enter it again.'}calc()}});

/* ---------- booking steps ---------- */
const AJ=window.AJA,SV=AJ.SERVICES,IST=330*6e4,GAP={Online:15,Offline:30};
let step=1,SLOTS=null,OLDAPI=false,SEL=[],OFFLINE_OK=false,SENDING=false;
const svcOf=id=>SV.find(s=>s.id===id);
const selectedIds=()=>[...f.querySelectorAll('input[name=svc]:checked')].map(x=>x.value);
const fmtDate=ds=>{const [y,m,d]=ds.split('-').map(Number);return new Date(Date.UTC(y,m-1,d)).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})};
const fmtTime=t=>{const [h,m]=t.split(':').map(Number);return ((h+11)%12+1)+':'+String(m).padStart(2,'0')+' '+(h<12?'am':'pm')};
const toMs=(ds,t)=>{const [y,mo,d]=ds.split('-').map(Number),[h,mi]=t.split(':').map(Number);return Date.UTC(y,mo-1,d,h,mi)-IST};
const span=s=>{const a=toMs(s.date,s.time);return[a,a+(s.dur+GAP[s.mode])*6e4]};
const clash=(a,b)=>{const[x,y]=span(a),[p,q]=span(b);return x<q&&p<y};
const modeLabel=m=>m==='Online'?'Online (Zoom)':'Offline (in person)';
const go=n=>{step=n;for(let i=1;i<=4;i++){$('p'+i).hidden=i!==n;const li=$('st'+i);li.className=i===n?'on':i<n?'done':''}
$('err').textContent='';window.scrollTo({top:0,behavior:'smooth'})};
const ready=!!AJ.API;
if(!ready){f.hidden=true;$('soon').hidden=false}

/* step 1: services */
const preset=new URLSearchParams(location.search).get('service');
f.querySelectorAll('input[name=svc]').forEach(x=>{if(x.value===preset)x.checked=true});
const syncArea=()=>{$('areawrap').hidden=!selectedIds().includes('tarot')};syncArea();
f.addEventListener('change',e=>{if(e.target.name==='svc')syncArea()});

/* date of birth: day / month / year choices */
const clearDob=()=>{$('dob').value='';['dobD','dobM','dobY'].forEach(id=>{$(id).value=''})};
(()=>{const y=$('dobY'),top=new Date().getFullYear()-18;let h='';for(let k=top;k>=1930;k--)h+='<option value="'+k+'">'+k+'</option>';y.insertAdjacentHTML('beforeend',h)})();
const syncDob=()=>{const d=$('dobD').value,m=$('dobM').value,y=$('dobY').value;let v='';
if(d&&m&&y){const t=new Date(Date.UTC(+y,+m-1,+d));if(t.getUTCMonth()===+m-1)v=y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0');else $('err').textContent='That date does not exist. Please check the day and month.'}
if($('dob').value!==v){$('dob').value=v;$('dob').dispatchEvent(new Event('change',{bubbles:true}))}};
['dobD','dobM','dobY'].forEach(id=>$(id).addEventListener('change',syncDob));

/* time of birth: hour / minute / AM-PM choices, plus a clock to tap */
const syncTob=()=>{const h=$('tobH').value,m=$('tobM').value,p=$('tobP').value;let v='';if(h&&m){let H=+h%12;if(p==='PM')H+=12;v=String(H).padStart(2,'0')+':'+m}
if($('tob').value!==v){$('tob').value=v;$('tob').dispatchEvent(new Event('input',{bubbles:true}))}};
['tobH','tobM','tobP'].forEach(id=>$(id).addEventListener('change',syncTob));
(()=>{const pop=$('clk'),face=$('clkFace'),hand=$('clkHand'),btn=$('clkBtn'),R=88;let mode='h';
const put=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new Event('change',{bubbles:true}))};
const cur=()=>({h:+$('tobH').value||0,m:$('tobM').value===''?-1:+$('tobM').value,p:$('tobP').value||'AM'});
const draw=()=>{const c=cur();face.querySelectorAll('.clkn').forEach(n=>n.remove());
const lab=mode==='h'?[...Array(12)].map((_,k)=>k+1):[...Array(12)].map((_,k)=>k*5);
lab.forEach((v,k)=>{const a=(mode==='h'?v:k)*30*Math.PI/180,n=document.createElement('span');n.className='clkn';n.textContent=mode==='h'?v:String(v).padStart(2,'0');
n.style.left='calc(50% + '+(R*Math.sin(a)).toFixed(1)+'px)';n.style.top='calc(50% - '+(R*Math.cos(a)).toFixed(1)+'px)';
if(mode==='h'?c.h===v:c.m===v)n.classList.add('sel');face.appendChild(n)});
const deg=mode==='h'?(c.h?c.h*30:null):(c.m>=0?c.m*6:null);hand.hidden=deg===null;if(deg!==null)hand.style.transform='translateX(-50%) rotate('+deg+'deg)';
$('clkH').textContent=c.h?String(c.h):'--';$('clkM').textContent=c.m>=0?String(c.m).padStart(2,'0'):'--';
$('clkH').className=mode==='h'?'on':'';$('clkM').className=mode==='m'?'on':'';
$('clkAM').className=c.p==='AM'?'on':'';$('clkPM').className=c.p==='PM'?'on':''};
const open=()=>{pop.hidden=false;btn.setAttribute('aria-expanded','true');mode=cur().h?'m':'h';draw()};
const close=()=>{pop.hidden=true;btn.setAttribute('aria-expanded','false')};
btn.addEventListener('click',()=>pop.hidden?open():close());
$('clkH').onclick=()=>{mode='h';draw()};$('clkM').onclick=()=>{mode='m';draw()};
$('clkAM').onclick=()=>{put('tobP','AM');draw()};$('clkPM').onclick=()=>{put('tobP','PM');draw()};
const pick=e=>{const r=face.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);let a=Math.atan2(dx,-dy)*180/Math.PI;if(a<0)a+=360;
if(mode==='h'){let h=Math.round(a/30)%12;if(!h)h=12;put('tobH',String(h))}else put('tobM',String(Math.round(a/6)%60).padStart(2,'0'));draw()};
let down=false;
face.addEventListener('pointerdown',e=>{down=true;try{face.setPointerCapture(e.pointerId)}catch(x){}pick(e)});
face.addEventListener('pointermove',e=>{if(down)pick(e)});
face.addEventListener('pointerup',()=>{if(!down)return;down=false;if(mode==='h'){mode='m';draw()}else close()});
face.addEventListener('pointercancel',()=>{down=false});
document.addEventListener('click',e=>{if(!pop.hidden&&!pop.contains(e.target)&&!btn.contains(e.target))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
['tobH','tobM','tobP'].forEach(id=>$(id).addEventListener('change',()=>{if(!pop.hidden)draw()}));
})();

/* step 2: details (validation kept from the earlier form) */
/* check that a typed city really exists (OpenStreetMap place search). If the lookup cannot be reached, we do not block the booking. */
const CITYOK={};
const cityExists=async()=>{const el=f.querySelector('input[name="City"]');if(!el)return true;
const cs=$('country').value===NL?val('Country'):$('country').value,ss=$('sState')?($('sState').value===NL?val('State'):$('sState').value):'';const q=[val('City'),ss,cs].filter(Boolean).join(', ');if(CITYOK[q]!==undefined)return CITYOK[q];
try{const c=new AbortController(),t=setTimeout(()=>c.abort(),7000);
const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=en&q='+encodeURIComponent(q),{signal:c.signal});clearTimeout(t);
if(!r.ok)return true;const j=await r.json();return CITYOK[q]=Array.isArray(j)&&j.length>0}catch(x){return true}};
const forWho=()=>(f.querySelector('input[name="forWhom"]:checked')||{}).value||'Myself';
const shareWho=()=>{const x=f.querySelector('input[name="shareThem"]:checked');return x?x.value:'No'};
const syncWho=()=>{const o=forWho()==='Someone else';$('bkbox').hidden=!o;$('nmlab').textContent=o?'Their name *':'Name *';$('booker').required=o;$('rel').required=o;$('theirPhone').required=o;const sh=o&&shareWho()==='Yes';$('theirMailBox').hidden=!sh;$('theirEmail').required=sh;if(!sh)$('theirEmail').value='';if(!o){$('booker').value='';$('rel').value='';$('theirPhone').value=''}const ot=o&&$('rel').value==='Other';$('relOtherBox').hidden=!ot;$('relOther').required=ot;if(!ot)$('relOther').value=''};
$('rel').addEventListener('change',syncWho);
f.querySelectorAll('input[name="forWhom"],input[name="shareThem"]').forEach(x=>x.addEventListener('change',syncWho));syncWho();
const validateDetails=()=>{
const missing=[...$('p2').querySelectorAll('[required]')].find(x=>!x.value.trim());
if(missing){$('err').textContent='Please fill in all details.';($({dob:'dobD',tob:'tobH'}[missing.id]||missing.id)||missing).focus();return false}
const q=n=>f.elements[n].value.trim();
if(forWho()==='Someone else'){if(!/^[\p{L}\p{M} .'-]{2,60}$/u.test($('booker').value.trim())){$('booker').focus();$('err').textContent='Please enter your own name (letters only, at least 2).';return false}if(!$('rel').value){$('rel').focus();$('err').textContent='Please choose their relationship to you.';return false}if($('rel').value==='Other'&&!/^[\p{L}\p{M} .'\/-]{2,40}$/u.test($('relOther').value.trim())){$('relOther').focus();$('err').textContent='Please type the relationship (letters only).';return false}}
if(!/^[\p{L}\p{M} .'-]{2,60}$/u.test(q('Name'))){f.elements['Name'].focus();$('err').textContent='Please enter a valid name (letters only, at least 2).';return false}
updateDob();if(!$('dob').value||$('dob').value<$('dob').min||$('dob').value>$('dob').max){fail('dob','You must be at least '+minAge()+' years old to book. Please check your date of birth.');return false}
if(!pobFind($('pob').value)){fail('pob','Please choose your birth place from the suggestions (pick the nearest big city if yours is not listed).');return false}
$('pob').value=pobFind($('pob').value);
if($('country').value===NL&&!curC()){$('err').textContent='Country not found. Please check the spelling and pick from the suggestions.';return false}
if($('sState')&&$('sState').value===NL){const c=curC();if(c&&c[1].length&&!c[1].some(x=>norm(x)===norm(val('State')))){$('err').textContent='State not found in this country. Please pick from the suggestions.';return false}}
if(!/^[\p{L}\p{M} .'()-]{2,60}$/u.test(val('City'))){$('err').textContent='Please enter a valid city name (letters only).';return false}
const r=rule(),n=$('phone').value;
if(r?!(n.length>=r[2]&&n.length<=r[3]&&(r[1]!==91||/^[6-9]/.test(n))):!/^\+[1-9]\d{7,14}$/.test(n)){fail('phone',$('hint').textContent);return false}
if(forWho()==='Someone else'){const tp=$('theirPhone').value.replace(/[\s().-]/g,'');if(!/^\+[1-9]\d{7,14}$/.test(tp)){$('err').textContent='Please enter their mobile number with country code, e.g. +91 98765 43210.';$('theirPhone').focus();return false}
if(shareWho()==='Yes'&&!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($('theirEmail').value.trim())){$('err').textContent='Please enter their email address so they can receive the booking details.';$('theirEmail').focus();return false}}
if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($('email').value.trim())){$('err').textContent='Please enter a valid email address.';$('email').focus();return false}
$('err').textContent='';return true};

/* step 3: one card per service, slots come from the booking sheet */
let SLOTT=0,SLOTP=null,TAKEN={},REQ={};
const loadSlots=()=>{if(SLOTP)return SLOTP;SLOTP=(async()=>{try{const r=await fetch(AJ.API+'?action=slots&_='+Date.now());const j=await r.json();if(!j.ok)throw new Error(j.error||'slots');SLOTS=j.slots;TAKEN=j.taken||{};REQ=j.req||{};OLDAPI=!(j.v>=2);SLOTT=Date.now()}finally{SLOTP=null}})();return SLOTP};
const freshSlots=()=>SLOTS&&Date.now()-SLOTT<45000?Promise.resolve():loadSlots();
loadSlots().catch(()=>{});
const buildSel=()=>{SEL=selectedIds().map(id=>SEL.find(s=>s.id===id)||{id,altD:'',altT:'',mode:svcOf(id).modes[0],dur:svcOf(id).durations[0],date:'',time:'',place:''})};
const datesFor=s=>Object.keys((SLOTS&&SLOTS[s.mode+'-'+s.dur])||{}).filter(d=>SLOTS[s.mode+'-'+s.dur][d].length).sort();
const MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const calHtml=(s,i,ds)=>{if(!s.vm||!/^\d{4}-\d{2}$/.test(s.vm))s.vm=(s.date||ds[0]).slice(0,7);
const first=ds[0].slice(0,7),last=ds[ds.length-1].slice(0,7);if(s.vm<first)s.vm=first;if(s.vm>last)s.vm=last;
const [y,m]=s.vm.split('-').map(Number),wd=new Date(Date.UTC(y,m-1,1)).getUTCDay(),dim=new Date(Date.UTC(y,m,0)).getUTCDate(),set=new Set(ds),tk=TAKEN[s.mode+'-'+s.dur]||{};
let h='<div class="cal" role="group" aria-label="Choose a date for '+svcOf(s.id).name+'"><div class="calh"><button type="button" class="calnav" data-cal="-1" aria-label="Previous month"'+(s.vm<=first?' disabled':'')+'>&#8249;</button><b>'+MN[m-1]+' '+y+'</b><button type="button" class="calnav" data-cal="1" aria-label="Next month"'+(s.vm>=last?' disabled':'')+'>&#8250;</button></div><div class="calg">';
['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(w=>h+='<span class="calw">'+w+'</span>');
for(let k=0;k<wd;k++)h+='<span></span>';
for(let d=1;d<=dim;d++){const ds2=s.vm+'-'+String(d).padStart(2,'0'),ok=set.has(ds2),full=!ok&&(tk[ds2]||[]).length>0,sun=(wd+d-1)%7===0;h+='<button type="button" class="cald'+(ok?' on':'')+(ok&&sun?' sun':'')+(full?' full':'')+'"'+(ok?' data-d="'+ds2+'" aria-pressed="'+(s.date===ds2)+'"':' disabled'+(full?' aria-label="'+d+', fully booked"':''))+'>'+d+'</button>'}
h+='</div><div class="lg"><span><i class="lg-a"></i>Available</span><span><i class="lg-s"></i>Sunday</span><span><i class="lg-t"></i>Fully booked</span></div><p class="calsel">'+(s.date?'Selected: '+fmtDate(s.date):'Tap a highlighted date to see times.')+'</p></div>';return h};
const cardHtml=(s,i)=>{const v=svcOf(s.id),ds=datesFor(s);let h='<div class="scard" data-i="'+i+'"><h3>'+v.name+'</h3>';
h+=v.modes.length>1?'<div class="seg" role="radiogroup" aria-label="Session type">'+v.modes.map(m=>'<label><input type="radio" name="mode'+i+'" value="'+m+'"'+(s.mode===m?' checked':'')+'> '+modeLabel(m)+'</label>').join('')+'</div>':'<p class="info"><span class="pill">'+modeLabel(s.mode)+'</span></p>';
h+=v.durations.length>1?'<label>Duration<select data-f="dur">'+v.durations.map(d=>'<option value="'+d+'"'+(s.dur===d?' selected':'')+'>'+d+' minutes</option>').join('')+'</select></label>':'<p class="info">'+s.dur+' minutes</p>';
if(!ds.length)h+='<p class="info">No open times right now for this choice. Please check again soon, or '+REACH+'.</p>';
else h+=calHtml(s,i,ds)+'<div class="times" id="t'+i+'"></div><small class="sm">All times are India time (IST).</small>';
if(s.mode==='Offline')h+='<div class="offp"><label>In which city will the session take place? *<input data-f="pcity" maxlength="60" autocomplete="off" placeholder="City" value="'+qa(s.pcity||'')+'"></label><label>What kind of place is it? *<select data-f="ptype"><option value="">Select</option>'+['Home','Office','Other'].map(o=>'<option'+(s.ptype===o?' selected':'')+'>'+o+'</option>').join('')+'</select></label>'+(s.ptype==='Other'?'<label>Please tell us the kind of place *<input data-f="pother" maxlength="60" placeholder="e.g. Studio, friend\'s home, garden" value="'+qa(s.pother||'')+'"></label>':'')+'<label>Full address *<textarea data-f="paddr" maxlength="250" placeholder="House or building, street, area, landmark">'+esc(s.paddr||'')+'</textarea></label></div><p class="info">Please arrange a quiet, peaceful space, free from crowds. Travel and other expenses are kindly borne by the jignasu.</p>';
return h+'</div>'};
const renderTimes=i=>{const s=SEL[i],box=$('t'+i);if(!box)return;const key=s.mode+'-'+s.dur,free=((SLOTS[key]||{})[s.date])||[],tk=((TAKEN[key]||{})[s.date])||[],rq=((REQ[key]||{})[s.date])||[],list=free.concat(tk).sort();
if(s.time&&s.date&&SEL.some((o,j)=>j!==i&&o.date&&o.time&&clash(s,o)))s.time='';
box.innerHTML=s.date?[['Morning',t=>t<'12:00'],['Afternoon',t=>t>='12:00'&&t<'17:00'],['Evening',t=>t>='17:00']].map(([nm,fn])=>{const g=list.filter(fn);return g.length?'<div class="tg"><h4>'+nm+'</h4><div class="tgrid">'+g.map(t=>{if(free.indexOf(t)<0)return '<button type="button" class="tk" disabled aria-label="'+fmtTime(t)+', taken">'+fmtTime(t)+'</button>';const bad=SEL.some((o,j)=>j!==i&&o.date&&o.time&&clash({...s,time:t},o));return '<button type="button" data-t="'+t+'"'+(rq.indexOf(t)>=0?' class="rq"':'')+(bad?' disabled':'')+' aria-pressed="'+(s.time===t)+'">'+fmtTime(t)+'</button>'}).join('')+'</div></div>':''}).join('')+(tk.length||rq.length?'<div class="lg"><span><i class="lg-a"></i>Available</span>'+(rq.length?'<span><i class="lg-r"></i>Already requested</span>':'')+(tk.length?'<span><i class="lg-t"></i>Taken</span>':'')+'</div>':'')+(rq.length?'<p class="info rqn">Someone has already requested a yellow time. You can still ask for it, but please choose your alternative time carefully.</p>':''):'<span class="info">Choose a date to see times.</span>'};
const renderAll=()=>{$('cards').innerHTML=(OLDAPI?'<p class="note">Availability is being refreshed. If you cannot see your preferred date, please '+REACH+'.</p>':'')+SEL.map(cardHtml).join('');SEL.forEach((s,i)=>renderTimes(i));$('cards').querySelectorAll('input[data-f=pcity]').forEach(cityAC)};
const refreshTimes=()=>SEL.forEach((s,i)=>renderTimes(i));
const askTerms=(yes,no)=>{const d=$('tc');d.returnValue='';d.onclose=()=>d.returnValue==='yes'?(OFFLINE_OK=true,yes&&yes()):(no&&no());d.showModal()};
$('tcYes').onclick=()=>$('tc').close('yes');$('tcNo').onclick=()=>$('tc').close('no');
$('cards').addEventListener('change',e=>{const c=e.target.closest('.scard');if(!c)return;const i=+c.dataset.i,s=SEL[i];
if(e.target.type==='radio'){const m=e.target.value;if(m===s.mode)return;
const apply=()=>{s.mode=m;s.date='';s.time='';s.altD='';s.altT='';renderAll()};
if(m==='Offline'&&!OFFLINE_OK){askTerms(apply,()=>renderAll())}else apply();return}
if(e.target.dataset.f==='ptype'){s.ptype=e.target.value;if(s.ptype!=='Other')s.pother='';renderAll();return}
if(e.target.dataset.f==='dur'){s.dur=+e.target.value;s.date='';s.time='';s.altD='';s.altT='';renderAll()}
if(e.target.dataset.f==='date'){s.date=e.target.value;s.time='';renderTimes(i)}});
const compose=s=>{s.place=[(s.ptype==='Other'?s.pother:s.ptype)||'',s.paddr||'',s.pcity||''].map(x=>String(x).trim()).filter(Boolean).join(', ')};
$('cards').addEventListener('input',e=>{const k=e.target.dataset.f;if(['pcity','pother','paddr'].includes(k)){const s=SEL[+e.target.closest('.scard').dataset.i];s[k]=e.target.value;compose(s)}});
$('cards').addEventListener('click',e=>{const n=e.target.closest('button[data-cal]');if(n){const c=n.closest('.scard'),s=SEL[+c.dataset.i],[y,m]=s.vm.split('-').map(Number),t=new Date(Date.UTC(y,m-1+(+n.dataset.cal),1));s.vm=t.getUTCFullYear()+'-'+String(t.getUTCMonth()+1).padStart(2,'0');renderAll();return}
const dd=e.target.closest('button[data-d]');if(dd){const c=dd.closest('.scard'),s=SEL[+c.dataset.i];s.date=dd.dataset.d;s.time='';renderAll();return}
const b=e.target.closest('button[data-t]');if(!b)return;const i=+b.closest('.scard').dataset.i;SEL[i].time=b.dataset.t;refreshTimes()});
const enterStep3=async()=>{buildSel();go(3);$('cards').innerHTML='<p class="info">Finding open times for you…</p>';$('next3').disabled=true;
try{await freshSlots()}catch(x){$('cards').innerHTML='<p class="info">We could not load the open times. Please try again in a moment, or '+REACH+'.</p>';return}
renderAll();$('next3').disabled=false;
if(SEL.some(s=>s.mode==='Offline')&&!OFFLINE_OK)askTerms(null,()=>{go(1);$('err').textContent='Offline sessions need your agreement to the offline terms. Please change your choice or agree to continue.'})};
const validateSlots=()=>{for(const [i,s] of SEL.entries()){const n=svcOf(s.id).name;
if(!s.date||!s.time){$('err').textContent='Please choose a date and time for '+n+'.';return false}
if(s.mode==='Offline'){const bad=m=>{$('err').textContent=m;return false};
if(!/^[\p{L}\p{M} .'()-]{2,60}$/u.test((s.pcity||'').trim()))return bad('Please tell us the city where the '+n+' session will take place.');
if(!s.ptype)return bad('Please choose the kind of place for the '+n+' session: Home, Office or Other.');
if(s.ptype==='Other'&&!/\p{L}{3}/u.test(s.pother||''))return bad('Please tell us what kind of place it is for the '+n+' session.');
const ad=(s.paddr||'').trim();if(ad.length<10||ad.split(/\s+/).length<3||!/\p{L}{3}/u.test(ad))return bad('Please share the full address for the '+n+' session (house or building, street, area).')}}
if(SEL.some(s=>s.mode==='Offline')&&!OFFLINE_OK){$('err').textContent='Please agree to the offline terms to continue.';return false}
$('err').textContent='';return true};

/* step 4: review and send */
const showReview=()=>{$('sum').innerHTML=SEL.map(s=>'<div><b>'+svcOf(s.id).name+'</b> · '+modeLabel(s.mode)+'<br>'+fmtDate(s.date)+', '+fmtTime(s.time)+' IST · '+s.dur+' minutes</div>').join('');
$('offnote').hidden=!SEL.some(s=>s.mode==='Offline');buildAlt();showPrice();go(4)};
const showPrice=async()=>{const bx=$('pricebox');bx.hidden=true;try{const items=SEL.map(s=>svcOf(s.id).name+'|'+s.mode+'|'+s.dur).join(';');const r=await fetch(AJ.API+'?action=quote&items='+encodeURIComponent(items)+'&_='+Date.now());const j=await r.json();if(!j.ok||!j.quote)return;const q=j.quote;
bx.innerHTML='<b>Price</b>'+q.lines.map(l=>'<div>'+esc(l.service)+' ('+l.duration+' min): '+esc(l.text)+'</div>').join('')+'<div style="border-top:1px solid rgba(94,42,77,.25);margin-top:6px;padding-top:6px"><b>Total: '+esc(q.totalText)+'</b></div>';bx.hidden=false}catch(x){}};
const buildAlt=()=>{const bx=$('altbox');if(!SLOTS){bx.hidden=true;bx.innerHTML='';return}bx.hidden=false;
bx.innerHTML='<h3>Alternative time *</h3><p class="info">Please choose an alternative date and time for each offering, in case your first choice is not available.</p>'+SEL.map((s,i)=>{const ds=datesFor(s);return '<div class="scard"><b>'+svcOf(s.id).name+'</b><label>Alternative date *<select data-ad="'+i+'"><option value="">Select date</option>'+ds.map(d=>'<option value="'+d+'"'+(d===s.altD?' selected':'')+'>'+fmtDate(d)+'</option>').join('')+'</select></label><label'+(s.altD?'':' hidden')+'>Alternative time (IST) *<select data-at="'+i+'"></select></label></div>'}).join('');
const fillT=i=>{const s=SEL[i],sel=bx.querySelector('[data-at="'+i+'"]');if(!sel)return;const d=s.altD;if(!d)return;const l=((SLOTS[s.mode+'-'+s.dur]||{})[d]||[]).filter(t=>!(d===s.date&&clash({...s,date:d,time:t},s)));sel.innerHTML='<option value="">Select time</option>'+l.map(t=>'<option value="'+t+'"'+(t===s.altT?' selected':'')+'>'+fmtTime(t)+'</option>').join('')};
SEL.forEach((s,i)=>fillT(i));
bx.onchange=e=>{const t=e.target;if(t.dataset.ad!==undefined){const i=+t.dataset.ad;SEL[i].altD=t.value;SEL[i].altT='';t.closest('.scard').querySelector('label:last-child').hidden=!t.value;fillT(i)}else if(t.dataset.at!==undefined){SEL[+t.dataset.at].altT=t.value}}};
const checkAlt=()=>{for(const s of SEL){if(!s.altD||!s.altT){$('err').textContent='Please choose an alternative date and time for '+svcOf(s.id).name+'.';return false}}return true};
$('next1').onclick=()=>{if(!selectedIds().length){$('err').textContent='Please choose at least one offering.';return}$('err').textContent='';go(2)};
$('back2').onclick=()=>go(1);
$('next2').onclick=async()=>{if(!validateDetails())return;const b=$('next2');b.disabled=true;const t=b.textContent;b.textContent='Checking\u2026';const ok=await cityExists();b.disabled=false;b.textContent=t;if(!ok){$('err').textContent='We could not find this city. Please check the spelling, or choose the nearest larger city.';const ci=f.querySelector('input[name="City"]');if(ci)ci.focus();return}enterStep3()};
$('back3').onclick=()=>go(2);
$('next3').onclick=()=>{if(validateSlots())showReview()};
$('back4').onclick=()=>go(3);
f.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName!=='TEXTAREA'&&e.target.type!=='submit'){e.preventDefault()}});
f.onsubmit=async e=>{e.preventDefault();if(step!==4||SENDING)return;
if(!$('ok').checked){$('err').textContent='Please tick the agreement box.';return}
if(!$('ok2').checked){$('err').textContent='Please tick the permission box to download the guidelines PDF.';return}
if(!validateDetails()||!validateSlots())return;
if(!checkAlt())return;
calc();const q=n=>f.elements[n].value.trim(),r=rule(),n=$('phone').value;
const payload={action:'create',website:q('website'),name:q('Name'),forWhom:forWho(),booker:forWho()==='Someone else'?$('booker').value.trim():q('Name'),theirPhone:forWho()==='Someone else'?$('theirPhone').value.replace(/[\s().-]/g,''):'',theirEmail:forWho()==='Someone else'&&shareWho()==='Yes'?$('theirEmail').value.trim():'',shareThem:forWho()==='Someone else'?shareWho():'',relationship:forWho()==='Someone else'?($('rel').value==='Other'?$('relOther').value.trim():$('rel').value):'',email:$('email').value.trim(),phone:r?'+'+r[1]+' '+n:n,dob:$('dob').value,tob:$('tob').value,pob:$('pob').value,
signs:SGOUT||[],country:val('Country'),state:val('State'),city:val('City'),area:q('Area'),questionArea:selectedIds().includes('tarot')?val('Question area'):'',
cityCheck:f.querySelector('input[name="City"]')?'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([val('City'),val('State'),val('Country')].join(', ')):'',
pdfPermission:true,offlineTermsAgreed:OFFLINE_OK,services:SEL.map(s=>({service:svcOf(s.id).name,mode:s.mode,duration:s.dur,date:s.date,start:s.time,altDate:s.altD,altStart:s.altT,place:s.mode==='Offline'?s.place.trim():''}))};
SENDING=true;const btn=$('send');btn.disabled=true;btn.textContent='Sending…';$('err').textContent='';
try{const res=await fetch(AJ.API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(payload)});const j=await res.json();
if(j.ok){location.href='pay.html?id='+encodeURIComponent(j.id)+(j.visit>1?'':'&pdf=1');return}
if(j.error==='alt_taken'){$('err').textContent=j.message;SLOTS=null;try{await loadSlots()}catch(x){}buildAlt()}
else if(j.error==='slot_taken'){SLOTS=null;$('err').textContent='';try{await loadSlots()}catch(x){}
const bad=(j.taken||[]);SEL.forEach((s,i)=>{if(bad.includes(i)){s.date='';s.time=''}});renderAll();go(3);
$('err').textContent='Sorry, a time you chose was just taken by someone else. Please choose another time.';}
else $('err').innerHTML=(j.message?String(j.message).replace(/</g,'&lt;'):'We could not send your booking. Please try again, or '+REACH+'.')}
catch(x){$('err').innerHTML='We could not send your booking. Please check your internet and try again, or '+REACH+'.'}
SENDING=false;btn.disabled=false;btn.textContent='Submit booking request'};
