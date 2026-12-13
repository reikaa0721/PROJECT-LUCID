// Model space faces right. The shoulder drives the wrist, then the long
// primary feathers fan independently, a fraction of a beat later.
const { sin, cos, PI, min, max, exp } = Math;
const path = d => new Path2D(d);
const body=path('M-52 -5 Q-42 -7 -26 -6 C-10 -14 4 -13 21 -6 C33 -4 45 -7 58 -9 L64 -7 Q52 -2 27 -1 C12 6 -2 13 -23 6 L-44 3 L-29 -1 Z');
const neck=path('M16 -7 C31 -3 42 -8 53 -10 Q58 -16 66 -10 L72 -9 L65 -5 C50 -6 35 0 22 -1 Z');
const crown=path('M54 -11 Q58 -16 65 -11 L59 -10 Z');
const bill=path('M65 -10 L89 -10 L65 -6Z');
const legs=path('M-16 2 L-72 1 L-82 4 L-74 0 L-16 -1 M-21 3 L-68 6 L-80 10 L-70 5 L-21 1');
const tail=path('M-23 -3 L-52 -6 L-48 -3 L-55 -3 L-39 1 L-47 3 Q-30 10 -17 6Z');
function paint(g,col,d){
 g.fillStyle=col; g.fill(d);
}
function wing(g,beat,far,roll) {
 const side=far?-1:1;
 const angle=0.85*sin(beat)+0.22;
 const tip=0.92*sin(beat-.72)+.12;
 // Project each bone independently so a banking bird retains wingspan.
 function drop(a){return -sin(a)*.85+side*cos(a)*roll}
 const x=10-12*side*cos(angle), y=drop(angle)*49;
 const end=x-21-18*side*cos(tip)-12*cos(beat), v=y+drop(tip)*54;
 const shade=far?'#aba8ac':'#f9f2e4', silk=far?'#d9d5d1':'#fffef2';
 g.beginPath();g.moveTo(15,-4);g.quadraticCurveTo(x+9,y*.58,x,y);
 g.lineTo(end,v);g.lineTo(end-17,v*.87);g.lineTo(x-38,y*.85);g.lineTo(-27,0);g.closePath();
 g.fillStyle=shade;g.fill();
 for(let i=0;i<10;i++){
   const a=i/9, bx=x-3-a*29, by=y*(1-.38*a), tx=end-32*sin(2.1*a), ty=v*(1-.43*a)+5*side*sin(PI*a);
   g.beginPath();g.moveTo(bx+5,by);g.quadraticCurveTo((bx+tx)*.5+6,(by+ty)*.5,tx,ty);
   g.quadraticCurveTo(tx-3,ty*.92,bx-7,by*.95);g.closePath();
   g.fillStyle=i%2?'#222026':'#343038';g.fill();
 }
 g.beginPath();g.moveTo(16,-4);g.quadraticCurveTo(x+10,y*.7,x,y);
 g.lineTo(x+(end-x)*.5,y+.5*(v-y));
 for(let i=0;i<9;i++){
  const a=(i+1)/9, xx=x-31*a+(end-x)*.5*(1-a), yy=y*(1-.86*a)+(v-y)*.5*(1-a)
  g.lineTo(xx,yy);g.lineTo(xx+5,yy*.85)
 }
 g.lineTo(-24,1);g.closePath();g.fillStyle=shade;g.fill();
 g.beginPath();g.moveTo(15,-4);g.quadraticCurveTo(x+6,.66*y,x,y);
 g.lineTo(x-4,y*.89);g.quadraticCurveTo(1,y*.28,-15,-3);
 g.fillStyle=silk;g.fill()
}
function bird(g,X,Y,s,dir,beat,bank,angle) {
 g.save();g.translate(X,Y);g.scale(s*dir,s);g.rotate(angle);
 wing(g,beat,true,bank);
 paint(g,'#19171b',legs);paint(g,'#fff9f1',body);paint(g,'#222028',tail);paint(g,'#161521',neck);
 paint(g,'#f02919',crown);paint(g,'#bc8856',bill);
 g.fillStyle='#fff';g.fillRect(62,-9.5,1.9,1.9)
 wing(g,beat,false,bank);
 g.restore()
}
export function flight(){
 let flock=[];
 function launch(x,y,t){
   const dir=x>.54?-1:1;
   flock=flock.filter(f=>t-f.t>0).slice(-3);
   for(let k=0;k<3;k++) flock.push({x,y,t:t+k*.23,k,dir})
 }
 function draw(g,w,h,t,reduced){
  if(reduced)return;
  flock=flock.filter(f=>t-f.t<6);
  for(let {x,y,t:start,k,dir} of flock){
    let u=(t-start)/6;if(u<0)continue;
    const bank=.42+.27*sin(u*8+k), a=u*PI;
    const X=w*(x+dir*((dir>0?1-x:x)+.28)*(u+.05*sin(a*2)));
    const Y=h*(y+(.32-y)*(1-exp(-6*u))-.15*sin(2*a)+.073*k*sin(a));
    const scale=min(w/1024,h/670)*(0.08+.91*(sin(a*.78)**1.7))*(k? .65-k*.09:1);
    g.save();g.globalAlpha=min(1,u*12,(1-u)*9);
    // A loose silk thread trailing the legs.
    if(k===0)for(let j=0;j<2;j++){
      g.lineWidth=(j?1:2.5)*scale;
      const l=260*dir*scale;
      const grad=g.createLinearGradient(X,Y,X-l,Y);
      grad.addColorStop(0,'#ff231b');grad.addColorStop(1,'#de231800');
      g.strokeStyle=grad;g.beginPath();
      for(let i=0;i<=32;i++){
       let p=i/32;
       g.lineTo(X-l*(.15+.85*p),Y+p*scale*(43*sin(t*4-p*4+.5*j)+22*j))
      }g.stroke()
    }
    bird(g,X,Y,scale,dir,8*t+k*1.32+.38*sin(12*u),bank,-.48*cos(2*a)-.32*exp(-u*8));
    g.restore()
  }
 }
 return {draw,launch,clear:()=>flock=[]}
}
