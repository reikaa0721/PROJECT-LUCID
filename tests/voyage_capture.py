from playwright.sync_api import sync_playwright
import math,base64,sys,time
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=1280,height=720),record_video_dir='/tmp/lucid5video',record_video_size=dict(width=1280,height=720))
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
 for name in ['星辰之隙','浮生之树','鲸落星河']:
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
 p.wait_for_timeout(5100)
 p.click('#share')
 p.wait_for_timeout(1700)
 print('link',p.input_value('#link'))
 p.click('#seal')
 p.click('#back');p.wait_for_timeout(1100)
 print(p.evaluate("[soundAt,performance.now(),times.length,1000*(times.length-1)/(times.at(-1)-times[0]),visits]"))
 start=time.time()
 audio=p.evaluate('finish()').split(',')[1]
 p.context.close();print('close lag',time.time()-start)
 open('/tmp/lucid5audio.webm','wb').write(base64.b64decode(audio))
 print(p.video.path());b.close()
