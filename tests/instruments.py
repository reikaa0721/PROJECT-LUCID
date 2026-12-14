from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page()
 p.add_script_tag(content=open('public/resonance.js').read().replace('export function','function'))
 p.wait_for_timeout(800)
 for i in [0,1,2,4]:
  print(i,p.evaluate("""async index=>{
    const hz=48000;
    let ctx=new OfflineAudioContext(2,hz*21,hz),master=ctx.createGain()
    master.connect(ctx.destination);master.gain.value=.52;
    const R=resonance(ctx,master), at=performance.now();
    R.scene(index);
    const elapsed=performance.now()-at;
    R.passage((index+4)%5,index);if(index===4)R.drop();
    [0,3,5].forEach((k,j)=>R.strike(k,j*.26))
    // Simulate the drone and a fast repeated gesture over its 73Hz base
    for(let k of [1,1.004,1.5,2,3.003]){
      const o=ctx.createOscillator(),g=ctx.createGain()
      g.gain.value=.09/k;o.frequency.value=k*[73.42,65.41,87.31,73.42,82.41][index];
      o.connect(g).connect(master);o.start();
    }
    for(let j=0;j<52;++j)ctx.suspend(.97+j*.115).then(()=>{R.strike((j>>3)%7,0,j/26-1);ctx.resume()})
    for(let j=0;j<=360;++j){
      ctx.suspend(7+j/30).then(()=>{R.pulse(ctx.currentTime);ctx.resume()})
    }
    ctx.suspend(19).then(()=>{R.scene(-1);ctx.resume()})
    const buf=await ctx.startRendering();
    const data=buf.getChannelData(0),right=buf.getChannelData(1)
    let peak=0,sum=0,side=0;
    for(let i=0;i<data.length;i++){
       let a=data[i],b=right[i];
       peak=Math.max(peak,Math.abs(a),Math.abs(b))
       sum+=a*a+b*b
       side+=(a-b)**2
    }
    const db=v=>(20*Math.log10(v)).toFixed(1)
    return {elapsed,peak:db(peak),rms:db(Math.sqrt(sum/(2*data.length))),side:db(Math.sqrt(side/data.length))}
  }""",i))
 b.close()
