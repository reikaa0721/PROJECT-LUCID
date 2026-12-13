import {shoal} from './shoal.js'
const $=s=>document.querySelector(s), c=$('canvas'), g=c.getContext('2d',{alpha:false})
const worlds=['赤月之海','星辰之隙','浮生之树'], colors=['#ff392d','#89dfff','#ffbc53']
const images=['bbbb','6113','6cf3'].map(k=>{let i=new Image(); i.src=k+'.webp';return i})
let W,H,D,t=0,last=0,scene=0,inside=false,down=false,charge=0,fade=0,zoom=0,mx=0,my=0,x=0,y=0,waves=[]
const {sin,cos,PI,random:r}=Math, TAU=PI*2
const fish=shoal(g)
let focus=0,wind,filter,step=0,startTime=0
function resize(){
 W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio,1.7,Math.sqrt(2100000/W/H))
 c.width=W*D;c.height=H*D;g.setTransform(D,0,0,D,0,0)
}
onresize=resize;resize()
let ac,master,enabled=false,chosen=false,notes=[],next=0
function audio(on){
 if(!ac){
  ac=new AudioContext();master=ac.createGain();master.gain.value=0;master.connect(ac.destination)
  const air=ac.createBufferSource(),noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate)
  let samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=r()*2-1
  air.buffer=noise;air.loop=true;wind=ac.createGain();filter=ac.createBiquadFilter()
  wind.gain.value=.035;filter.frequency.value=380
  air.connect(filter).connect(wind).connect(master);air.start()
  for(let k of [1,1.004,1.5,2,3.003]){
   let o=ac.createOscillator(),a=ac.createGain();a.gain.value=.09/k;o.connect(a).connect(master);o.start();notes.push([o,k])
  }
 }
 ac.resume();enabled=on;$('#sound').setAttribute('aria-pressed',on)
 master.gain.setTargetAtTime(on?.52:0,ac.currentTime,.25);tune()
}
function tune(){for(const [o,k] of notes)o.frequency.setTargetAtTime([73.42,65.41,87.31][scene]*k,ac.currentTime,.6)}
function chime(key,delay=0){
 if(!enabled)return
 const when=ac.currentTime+delay
 for(let n of [1,2,3.01]){
  let o=ac.createOscillator(),a=ac.createGain();o.frequency.value=[293.66,261.63,349.23][scene]*[1,1.125,1.25,1.5,1.667,2,2.25][key]*n
  a.gain.setValueAtTime(.00001,when);a.gain.exponentialRampToValueAtTime(.088/n,when+.035)
  a.gain.exponentialRampToValueAtTime(.00001,when+4/n);o.connect(a).connect(master);o.start(when);o.stop(when+4)
 }
}
function change(i){
 scene=(i+3)%3;fade=1;step=0;startTime=t;charge=0;down=false;waves=[]
 document.documentElement.style.setProperty('--pos',scene)
 document.documentElement.style.setProperty('--accent',colors[scene])
 $('strong').textContent='0'+(scene+1);$('#name').textContent=worlds[scene]
 tune();[0,3,5].forEach((k,i)=>chime(k,i*.26))
}
function enter(on){
 inside=on;startTime=t;document.body.classList.toggle('inside',on);$('section').hidden=!on
 if(on&&!chosen)audio(true)
 if(on)chime(0);down=false;charge=0
}
$('#sound').onclick=()=>{chosen=true;audio(!enabled)}
$('#enter').onclick=()=>enter(true)
$('#back').onclick=()=>enter(false)
$('.brand').onclick=()=>change(0)
$('#full').hidden=!document.fullscreenEnabled
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.querySelectorAll('.nav button').forEach((b,i)=>b.onclick=()=>change(scene+2*i-1))
$('#menu').onclick=()=>$('dialog').showModal()
$('#close').onclick=()=>$('dialog').close()
worlds.forEach((w,i)=>{
 let b=document.createElement('button');b.textContent='0'+(i+1)+'　'+w
 b.style.backgroundImage='linear-gradient(90deg,#000b,transparent),url('+images[i].src+')'
 b.onclick=()=>{change(i);$('dialog').close()};$('#list').append(b)
})
onkeydown=e=>{
 if($('dialog').open)return
 if(e.key==='Escape')enter(false)
 if(e.key==='ArrowLeft')change(scene-1)
 if(e.key==='ArrowRight')change(scene+1)
 if(e.code==='Space'&&e.target===document.body&&!e.repeat)inside?down=true:enter(true)
}
onkeyup=()=>down=false
onpointermove=e=>{mx=e.clientX/W-.5;my=e.clientY/H-.5}
c.onpointerdown=e=>{
 onpointermove(e);down=inside;c.setPointerCapture(e.pointerId)
 focus=1;waves.push({x:e.clientX,y:e.clientY,time:t});chime(Math.floor((mx+.5)*6.999))
}
onpointerup=onpointercancel=onblur=()=>down=false
const vessel=new Path2D('M-57 -12Q-22 -4 17 -7Q41 -8 59 -17L46 -3Q40 2 -31 0Q-46 0 -57 -12 M-7 -7L-5 -18L-6 -30L-3 -37L3 -37L6 -33L8 -19L5 -20L8 -6Z M-4 -37L-3 -42Q-1 -47 3 -42L4 -36Z M-11 -38L0 -45L11 -38Z M6 -23L24 -41L-17 3Z')
function boat(X,Y,s){
 g.save();g.translate(X,Y+sin(2*t)*1.2);g.scale(s,s);g.rotate(.014*sin(1.7*t))
 g.fillStyle='#09070a';g.fill(vessel)
 g.strokeStyle=colors[scene];g.lineWidth=2;g.beginPath();g.moveTo(2,-35)
 for(let i=1;i<33;i++)g.lineTo(-i,-35+i*.12+i*.08*sin(5*t-i*.24));g.stroke()
 g.scale(1,-.57);g.globalAlpha=.55;g.fill(vessel);g.restore()
}
let dust=Array.from({length:250},()=>[r(),r(),r(),r()])
function sky(){
 for(let j=0;j<20;j++){
  let [a,b,z]=dust[j],u=(t*.017+.24+a*.23+(j>13?.51:0))%1.4-.2
  let X=W*(u+.075*sin(t*.15+z*4)),Y=H*(.51+.15*b-.17*sin(u*6+a*.7)+.025*cos(2*z+t))
  let s=(3+z*z*10)*Math.min(1,W/800),v=sin(t*(3+a*2)+j)*.65
  g.save();g.translate(X,Y);g.scale(s,s);g.rotate(.28*sin(t+j))
  g.fillStyle=scene===1?'#c2ebff':'#101014'
  g.beginPath();g.moveTo(-1,v);g.quadraticCurveTo(-.3,-.36,0,0);g.quadraticCurveTo(.3,-.36,1,v*.8);g.quadraticCurveTo(.28,-.15,0,.19);g.quadraticCurveTo(-.28,-.13,-1,v);g.fill();g.restore()
 }
 for(const [a,b,z,p] of dust){
  let X=((a+2+.008*t*z+.03*sin(t*.41+p*18)-x*.1*z)%1)*W,Y=((b+1000-t*z*.024-y*z*.07)%1)*H
  g.fillStyle=p>.42?colors[scene]:'#fff';g.globalAlpha=(.56+.44*sin(p*15+t*1.6))*z*(W<650?.64:1)
  g.beginPath();g.arc(X,Y,.38+z*z*2,0,TAU);g.fill()
 }
 g.globalAlpha=1
}
function draw(now){
 let dt=Math.min(.1,(now-last)/1000);last=now;t+=dt
 let ease=1-Math.exp(-dt*3)
 x+=(mx-x)*ease;y+=(my-y)*ease
 focus=Math.max(0,focus-dt*.68)
 if(inside)$('section p').style.opacity=t-startTime>6||down?0:1
 if(enabled){
  filter.frequency.setTargetAtTime(360+charge**3*3100+fade*710,ac.currentTime,.07)
  wind.gain.setTargetAtTime(.04+charge*.19+fade*.16,ac.currentTime,.08)
  if(Math.floor(charge*7)>step)chime(Math.floor(charge*7))
  step=Math.floor(charge*7)
 }
 charge=Math.max(0,charge+dt*(down?.45:-.9))
 if(charge>=1)change(scene+1)
 zoom+=((inside?1:0)-zoom)*ease*.45
 fade=Math.max(0,fade-dt*.82)
 if(t>next&&enabled&&inside){chime(Math.floor(r()*6));next=t+2+r()*3}
 const img=images[scene],scale=1.04+zoom*.09+charge**3*.7+.006*sin(t*.5)
 let portrait=W/H<.85
 let h=H*(portrait?.79:Math.min(1.16,Math.max(1,W/H*.563)))*scale,w=Math.max(h*1.777,W*scale)
 let L=W*.5-w*.5-x*W*.04
 let horizon=[.742,.754,.77][scene], line=H*((portrait?.66:.69)+.044*zoom+.09*charge)-y*.024*H
 let T=line-h*horizon
 if(img.naturalWidth){
  if(T>0)g.drawImage(img,0,0,1672,2,L,0,w,T+1)
  g.drawImage(img,L,T,w,h)
  if(T+h<H)g.drawImage(img,0,938,1672,2,L,T+h-1,w,H-T-h+2)
  for(let j=Math.max(0,line);j<Math.min(H,T+h);j+=2){
   let d=(j-line)/h,m=sin(j*.69+t*2)+sin(1.73*j-t*2.2)+sin(j*.13+2*t)
   let force=0
   for(const o of waves){
    let delta=j-o.y,age=t-o.time
    force+=Math.sin(delta*.37-age*21)*Math.max(0,1-Math.abs(delta)/(age*85+1))*(2-age)
   }
   g.drawImage(img,0,941*((j-T)/h+m*d*.006)+force,1672,2.2*941/h,L+m*d*13,j,w,2.3)
  }
  boat(W*(.5+zoom*x*.42),line+H*.041,Math.min(H/830,W/580)*(1+zoom*.55))
 }
 sky()
 fish(W,H,t,dt,x,y,zoom,charge,scene,focus)
 if(charge>.04){
  g.save();g.globalCompositeOperation='lighter'
  g.translate(W*(.5+x*.4),H*(.46+y*.4))
  for(let [a,b,z] of dust){
   let u=(b+t*.25+charge*.9)%1,angle=a*TAU+charge+u*.15
   let d=u*u*Math.max(W,H)*.89
   g.globalAlpha=charge*Math.sin(u*PI)
   g.strokeStyle=z>.5?colors[scene]:'#fff'
   g.beginPath();g.moveTo(d*cos(angle),d*sin(angle));d*=1+charge*.21
   g.lineTo(d*cos(angle+.013),d*sin(angle+.013));g.stroke()
  }
  g.restore()
 }
 waves=waves.filter(o=>t-o.time<2)
 for(let o of waves){
  let f=(t-o.time)/2;g.strokeStyle='rgba(255,255,255,'+.75*(1-f)**3+')'
  for(let k of [1,.8,.56]){g.beginPath();g.ellipse(o.x,o.y,k*f*310,k*f*(o.y>H*.72?65:310),0,0,TAU);g.stroke()}
 }
 if(charge){
  g.strokeStyle='white';g.lineWidth=2;g.beginPath();g.arc(W*(x+.5),H*(y+.5),30,-PI/2,TAU*charge-PI/2);g.stroke();g.lineWidth=1
 }
 g.fillStyle='rgba(255,245,235,'+Math.max(fade**2,charge**7)+')';g.fillRect(0,0,W,H)
 requestAnimationFrame(draw)
}
requestAnimationFrame(draw)
