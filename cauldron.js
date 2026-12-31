/* Voices page: heart rating with Nii and Ocean. The review form (qv.js) still does the sending. */
(function(){
function start(){
var f=document.getElementById('vf'),t=document.getElementById('vt'),done=document.getElementById('vd');
if(!f||!t||!done)return;
var W=720,H=638,I={},rate=0,began=0,last=-1,typing=false,calm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
[0,1,3,4,5,6,7,8].forEach(function(i){I[i]=new Image();I[i].src='rv'+i+'.webp?v=1'});
var st=document.createElement('style');st.textContent=
'.rv{margin:0 auto 16px;max-width:520px;text-align:center}.rv .p{position:relative;border-radius:22px;overflow:hidden;border:2px solid #fff;box-shadow:0 18px 30px #2F446840}'+
'.rv canvas{display:block;width:100%;height:auto;aspect-ratio:720/638;background:#5b74b0}'+
'.rv .h{position:absolute;bottom:0;left:50%;transform:translateX(-50%);display:flex;width:78%;height:14%}.rv .h button{flex:1;background:none;border:0;cursor:pointer;padding:0;border-radius:50%}'+
'.rv .h button:focus-visible{outline:3px solid #fff}.rv p{margin:8px 0 0;font:italic 500 19px "Cormorant Garamond",Georgia,serif}'+
'#vl .vc{background:linear-gradient(145deg,#fff,#FBF7F2 55%,#F1ECF4);border:1px solid #fff;border-radius:20px;color:#2F4468;box-shadow:0 10px 24px #2F446826}';
document.head.appendChild(st);
var box=document.createElement('div');box.className='rv';
box.innerHTML='<div class="p"><canvas width="720" height="638" role="img" aria-label="Nii and Ocean react to your heart rating"></canvas><div class="h" role="group" aria-label="Your rating"></div></div><p aria-live="polite">Tap a heart to rate your session</p>';
f.parentNode.insertBefore(box,f);
var c=box.querySelector('canvas'),g=c.getContext('2d'),say=box.querySelector('p'),row=box.querySelector('.h');
var words=['','Ouch! One heart landed on her head.','Oh… Nii and Ocean are a little let down.','Hmm… they are wondering.','Yay! Nii and Ocean are glad.','So much love! Thank you.'];
[1,2,3,4,5].forEach(function(n){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',n+(n>1?' hearts':' heart'));b.setAttribute('aria-pressed','false');
b.onclick=function(){rate=n;began=performance.now();say.textContent=words[n];[].forEach.call(row.children,function(x,i){x.setAttribute('aria-pressed',i===n-1?'true':'false')})};row.appendChild(b)});
function R(a){var x=Math.sin(a*91.7)*43758.5;return x-Math.floor(x)}
function ease(k){k=k<0?0:k>1?1:k;return k*k*(3-2*k)}
function heart(x,y,s,col,rot){g.save();g.translate(x,y);g.rotate(rot||0);g.fillStyle=col;g.beginPath();
for(var i=0;i<=40;i++){var a=i/40*Math.PI*2,px=s*Math.pow(Math.sin(a),3),py=-s*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16;i?g.lineTo(px,py):g.moveTo(px,py)}
g.fill();g.fillStyle='rgba(255,255,255,.65)';g.beginPath();g.arc(-s*.42,-s*.38,s*.17,0,7);g.fill();g.restore()}
function pic(i,T,alpha,shake){var im=I[i];if(!im.complete||!im.naturalWidth)return;var z=calm?1:1.03+.018*Math.sin(T/22),w=W*z,h=H*z;
g.globalAlpha=alpha;g.drawImage(im,(W-w)/2+(calm?0:6*Math.sin(T/31))+(shake||0),(H-h)/2+(calm?0:4*Math.sin(T/17)),w,h);g.globalAlpha=1}
function note(x,y,s,a,size){g.save();g.globalAlpha=a;g.fillStyle='#2F4468';g.textAlign='center';g.textBaseline='middle';g.font='italic 600 '+(size||40)+'px "Cormorant Garamond",Georgia,serif';g.fillText(s,x,y);g.restore()}
var cols=['#F078AA','#FFAACD','#FFD2E8'];
function floating(T,n,s){for(var i=0;i<n;i++){var u=(R(i+3)+T/75)%1;heart(R(i)*W+20*Math.sin(T/9+i),H-u*(H+60),(12+R(i+9)*18)*s,cols[i%3],R(i+5)-.5)}}
function pile(level,shift){for(var i=0;i<110;i++){var p=1-i/110,x=R(i+40)*(W+40)-20,target=H+10-p*H*.78,y=target+(1-ease((level-p*.6)/.4))*(H+80-target);
if(level>0&&y<H+50)heart(x+(x<W/2?-1:1)*shift*W*.55*(.5+p),y+shift*H*.55,26+R(i+70)*26,['#F07DAC','#FCA5C8','#FFBEDA'][i%3],R(i+90)*1.2-.6)}}
function dim(a){g.fillStyle='rgba(40,55,110,'+a+')';g.fillRect(0,0,W,H)}
function scene(n,j,T){
 var k;
 if(n===0){pic(4,T,1);return}
 if(n===1){
  if(j<18){pic(4,T,1);heart(W*.4,-60+(H*.16+60)*Math.pow(j/18,2),46,'#F078AA');return}
  var sh=14*Math.sin(j*2.2)*Math.max(0,1-(j-18)/14);
  pic(4,T,1);pic(1,T,ease((j-18)/4),sh);dim(.26*ease((j-18)/14));
  k=(j-18)/30;if(k<2.5)heart(W*.4-170*k,H*.16-150*Math.sin(Math.min(1,k)*Math.PI*.6)+520*Math.pow(Math.max(0,k-.35),2),46,'#F078AA',k*3.5);
  if(j<32){g.strokeStyle='#fff';g.lineWidth=4;for(var q=0;q<8;q++){var a=q*Math.PI/4,r=55+(j-18)*4;g.beginPath();g.moveTo(W*.4+r*Math.cos(a),H*.16+r*Math.sin(a));g.lineTo(W*.4+(r+22)*Math.cos(a),H*.16+(r+22)*Math.sin(a));g.stroke()}}
  note(410,80,'Ouch!',ease((j-22)/8),44);note(595,235,'Ouch!',ease((j-30)/8),44);return}
 if(n===2){pic(4,T,1);pic(0,T,ease(j/10));dim(.24*ease(j/15));
  [W*.6,W*.72].forEach(function(x,q){heart(x+14*Math.sin(j/8+q*2),Math.min(H-110-q*40,60+j*(3.2+q*.6)),26,'#D787AF',.3*Math.sin(j/9+q))});
  note(565,122,'Oh…',ease((j-12)/12),54);return}
 if(n===3){pic(4,T,1);pic(3,T,ease(j/10));
  for(var h=0;h<3;h++)heart(W*.66+110*Math.cos(j/11+h*2.09),H*.2+45*Math.sin(j/11+h*2.09),24,'#F078AA');
  note(565,330+4*Math.sin(j/6),'Hmm…?',ease((j-10)/10),46);return}
 if(n===4){pic(4,T,1);pic(5,T,ease(j/12));floating(T,18,.75);return}
 if(j<62){pic(5,T,1);pic(6,T,ease(j/12));for(var i=0;i<46;i++)heart(R(i)*W,(j*17+R(i+1)*H*1.3)%(H+120)-60,12+R(i+2)*18,cols[i%3],j/8+i);pile(ease((j-12)/44),0);return}
 if(j<130){pic(6,T,1,j<112?0:6*Math.sin(j*1.7));pile(1,0);return}
 if(j<190){pic(6,T,1);pic(7,T,ease((j-130)/10));pile(1,ease((j-136)/44));return}
 pic(7,T,1);pic(8,T,ease((j-190)/16));floating(T,22,.7)
}
function box2(){
 g.save();g.fillStyle='rgba(255,255,255,.45)';g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=2;
 var x=W-270,y=20,w=256,h=232,r=26;g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.fill();g.stroke();
 g.fillStyle='#19264B';g.font='italic 500 28px "Cormorant Garamond",Georgia,serif';var lines=[],line='';
 t.value.replace(/\s+/g,' ').split(' ').forEach(function(wd){
  while(g.measureText(wd).width>w-36){var m=wd.length;while(m>1&&g.measureText(wd.slice(0,m)).width>w-36)m--;if(line){lines.push(line);line=''}lines.push(wd.slice(0,m));wd=wd.slice(m)}
  var tr=line?line+' '+wd:wd;if(g.measureText(tr).width>w-36){lines.push(line);line=wd}else line=tr});
 if(line)lines.push(line);lines.slice(-6).forEach(function(l,i){g.fillText(l,x+18,y+40+i*34)});g.restore()
}
var seen=true;if(window.IntersectionObserver)new IntersectionObserver(function(e){seen=e[0].isIntersecting}).observe(box);
function frame(now){
 requestAnimationFrame(frame);var T=now*.024;if(!seen||now-last<33)return;last=now;
 var j=rate?(calm?400:(now-began)*.024):0;g.clearRect(0,0,W,H);scene(rate,j,T);
 for(var i=0;i<36;i++){var u=(R(i+200)+T/48)%1;g.fillStyle='rgba(255,255,255,'+Math.sin(Math.PI*u)+')';g.beginPath();g.arc(W*.765+(R(i+300)*180-90)*(.4+u),H*.77-u*230,1.5+R(i)*2,0,7);g.fill()}
 if(typing&&t.value.trim())box2();
 for(var q=0;q<5;q++){var on=q<rate,age=j-q*4,pop=on?1+.5*Math.max(0,1-Math.abs(age-4)/4):1;heart(W/2-112+q*56,H-42,22*pop,on&&age>0?'#EE5F96':'rgba(255,255,255,.75)')}
}
requestAnimationFrame(frame);
t.addEventListener('focus',function(){typing=true});t.addEventListener('input',function(){typing=true});t.addEventListener('blur',function(){typing=false});
/* add the chosen hearts to the words just before qv.js sends them */
f.addEventListener('submit',function(){
 var v=t.value.replace(/\s*[♥♡]{5}\s*$/,'').trim();
 if(rate&&v.length>=15)t.value=v.slice(0,1194)+' '+'♥♥♥♥♥'.slice(0,rate)+'♡♡♡♡♡'.slice(0,5-rate);
},true);
new MutationObserver(function(){if(!done.hidden)done.parentNode.insertBefore(box,done)}).observe(done,{attributes:true,attributeFilter:['hidden']});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
