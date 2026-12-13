// A dream letter is a URL fragment. No microphone, image or server upload.
// 1 byte for each axis and 1 for absolute time in 32 ms units. Four
// length-prefixed phrases take at most 838 URL characters + the prefix.
export function encode(paths){
 const bytes=[];
 for(const line of paths){
  bytes.push(line?.length||0);
  if(line) for(const p of line) bytes.push(Math.round(p.x*255),Math.round(p.y*255),Math.round(p.t/.032))
 }
 return '#song='+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
export function decode(hash){
 if(!/^#song=[A-Za-z0-9_-]{6,838}$/.test(hash))return;
 let data;
 try{data=atob(hash.slice(6).replaceAll('-','+').replaceAll('_','/'))}catch{return}
 let i=0;
 const read=()=>data.charCodeAt(i++), paths=[];
 for(let scene=0;scene<4;scene++){
  const n=read();
  if(!Number.isInteger(n)||n>52||n===1||i+3*n>data.length)return;
  let row=[];
  for(let j=0;j<n;j++){
   const x=read()/255,y=read()/255,t=read()*.032;
   if(t>8||(!j&&t)||(j>0&&t<row[j-1].t)||(j>1&&t-row[j-1].t<.09))return;
   row.push({x,y,t})
  }
  paths.push(n?row:null)
 }
 if(i===data.length&&paths.some(Boolean))return paths
}

// Voyage uses its own score, never overwriting a hand-drawn phrase.
export const voyage = [
  [[.21,.57],[.31,.39],[.43,.31],[.54,.35],[.57,.46],[.51,.53],[.41,.51],[.37,.40],[.45,.27],[.64,.22],[.77,.30]],
  [[.21,.46],[.49,.20],[.77,.46],[.32,.30],[.48,.57],[.68,.30],[.21,.46]],
  [[.16,.61],[.29,.43],[.36,.46],[.44,.59],[.53,.55],[.61,.36],[.69,.29],[.78,.34],[.86,.46]]
].map(points=>points.map(([x,y],j)=>({x,y,t:j*3.25/(points.length-1)})))
