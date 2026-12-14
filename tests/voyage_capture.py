from playwright.sync_api import sync_playwright
import math,base64,sys,time,json,tempfile
from pathlib import Path
folder=Path(tempfile.mkdtemp(prefix="lucid-capture-"))
print(folder,flush=True)
size=dict(width=1280,height=720)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport=size,record_video_dir=str(folder),record_video_size=size)
 p.on('pageerror',lambda e:print('error',e))
 p.add_init_script("""window.times=[];window.visits=[];function tick(t){times.push(t);const scene=document.querySelector("#name")?.textContent;
 if(scene && visits.at(-1)?.[1]!==scene)visits.push([t,scene]);requestAnimationFrame(tick)}requestAnimationFrame(tick)
 const orig=AudioNode.prototype.connect;
 AudioNode.prototype.connect=function(to,...args){
  if(to===this.context.destination){
   let dest=this.context.createMediaStreamDestination();
   orig.call(this,dest);
   let recorder=new MediaRecorder(dest.stream),buffers=[]
   recorder.ondataavailable=e=>buffers.push(e.data)
   recorder.start();window.soundAt=performance.now()
   window.finish=()=>new Promise(resolve=>{
    recorder.onstop=()=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.readAsDataURL(new Blob(buffers))};recorder.stop()
   })
  }
  return orig.call(this,to,...args)
 }""")
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000/#voyage')
 p.wait_for_timeout(1400)
 p.click('#enter')
 p.mouse.move(932,502)
 assert p.get_attribute('#tour','aria-pressed')=='true'
 for name in ['星辰之隙','浮生之树','鲸落星河','镜海生花']:
  p.wait_for_function("n=>document.querySelector('#name').textContent===n",arg=name,timeout=30000)
  print(name,p.evaluate('performance.now()'))
 p.wait_for_function("document.querySelector('#tour').getAttribute('aria-pressed')==='false'",timeout=35000)
 print('handover',p.evaluate('performance.now()'))
 p.wait_for_timeout(1600)
 p.mouse.move(240,352);p.mouse.down()
 for j in range(34):
  p.mouse.move(240+j*24,352-140*math.sin(j*.20))
  p.wait_for_timeout(33)
 p.mouse.up()
 p.wait_for_timeout(1200)
 p.click('#echo')
 p.wait_for_timeout(3300)
 p.click('#share')
 p.wait_for_timeout(1700)
 print('link',p.input_value('#link'))
 p.click('#seal')
 p.mouse.move(640,310);p.mouse.down()
 p.wait_for_function("document.querySelector('#name').textContent==='赤月之海'",timeout=6500)
 p.mouse.up()
 p.wait_for_timeout(1900)
 p.click('#back');p.wait_for_timeout(1100)
 events=p.evaluate("({soundAt,end:performance.now(),frames:times.length,fps:1000*(times.length-1)/(times.at(-1)-times[0]),visits})")
 print(events)
 (folder/'events.json').write_text(json.dumps(events,ensure_ascii=False))
 start=time.time()
 audio=p.evaluate('finish()').split(',')[1]
 p.context.close();print('close lag',time.time()-start)
 (folder/'audio.webm').write_bytes(base64.b64decode(audio))
 Path(p.video.path()).rename(folder/'screen.webm')
 b.close()
