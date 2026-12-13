// Each body follows the recent path of its nose. Fins grow along local normals.
export function shoal(ctx) {
 const {sin,cos,PI,hypot}=Math
 const school=Array.from({length:16},(_,i)=>({path:[],phase:i*2.4}))
 let spin=0
 return function draw(w,h,t,dt,x,y,dive,charge,scene,focus){
  if(dive<.03){school.forEach(f=>f.path.length=0);return}
  spin+=dt*(.62+charge*3)
  let size=Math.min(h,w*1.2)
  const hue=['#ff5733','#5ccfff','#ffad3b'][scene]
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  for(let [i,fish] of school.entries()){
   let a=spin*(1+i*.021)+fish.phase,R=(.17+.18*(i%5)/4)*(1-charge*.83)*(1-focus*.8)
   let z=cos(a)*.44+.56
   let s=size*(.024+.095*z*z)*(i%4===0?1.6:.74)
   let X=w*(.5+x*(.51+.49*focus)+R*cos(a)),Y=h*(.43+y*(.5+.45*focus)+R*(sin(a)+.24*sin(i+t)))
   let path=fish.path
   if(!path.length)for(let j=0;j<=46;j++)path.push({x:w/2,y:h*.76})
   let head=path[0],k=1-Math.exp(-dt*(2+charge*5+i*.13))
   head.x+=(X-head.x)*k;head.y+=(Y-head.y)*k
   let left=[],right=[]
   for(let j=1;j<path.length;j++){
    let p=path[j],prev=path[j-1],dx=p.x-prev.x,dy=p.y-prev.y,len=hypot(dx,dy)||1
    let u=j/24, nx=-dy/len,ny=dx/len
    let wave=.004*s*sin(t*6+fish.phase-u*6)*u
    p.x=prev.x+dx/len*s/24+nx*wave;p.y=prev.y+dy/len*s/24+ny*wave
    let breadth=s*(u<.8?.12*Math.sqrt(sin(PI*u/.8))*(1-u)+.012:.014+.094*sin((u-.8)*2.76))
    left.push([p.x+nx*breadth,p.y+ny*breadth]);right.push([p.x-nx*breadth,p.y-ny*breadth])
   }
   let tail=path[39]
   const grad=ctx.createLinearGradient(head.x,head.y,tail.x,tail.y)
   grad.addColorStop(0,'#fff9da');grad.addColorStop(.22,hue);grad.addColorStop(.72,hue+'5c');grad.addColorStop(1,hue+'00')
   ctx.fillStyle=grad;ctx.globalAlpha=dive*(.6+.37*z)
   ctx.beginPath();ctx.moveTo(head.x,head.y)
   for(let p of left)ctx.lineTo(...p)
   for(let j=right.length-1;j>=0;j--)ctx.lineTo(...right[j])
   ctx.fill()
   for(let edge of [left,right]){
    ctx.beginPath();ctx.moveTo(...edge[4])
    ctx.quadraticCurveTo(2.7*edge[9][0]-1.7*path[10].x,2.7*edge[9][1]-1.7*path[10].y,...edge[14])
    ctx.lineTo(path[9].x,path[9].y);ctx.fill()
    ctx.strokeStyle=grad;ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(...edge[14])
    for(let j=15;j<45;j++)ctx.lineTo(...edge[j])
    ctx.stroke()
   }
   const glow=ctx.createRadialGradient(head.x,head.y,0,head.x,head.y,s*.43)
   glow.addColorStop(0,hue+'82');glow.addColorStop(1,hue+'00')
   ctx.fillStyle=glow;ctx.fillRect(head.x-s/2,head.y-s/2,s,s)
  }
  ctx.restore()
 }
}
