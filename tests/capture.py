from playwright.sync_api import sync_playwright
import math,base64,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=1280,height=720),record_video_dir='/tmp/recording',record_video_size=dict(width=1280,height=720))
 p.on('pageerror',lambda e:print('error',e))
 p.add_init_script("""window.times=[];function tick(t){times.push(t);requestAnimationFrame(tick)}requestAnimationFrame(tick)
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
 p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000')
 p.wait_for_timeout(1700);p.screenshot(path='/tmp/final.jpg')
 start=p.evaluate('performance.now()')
 p.click('#enter');p.wait_for_timeout(1900)
 for i in range(3):
  p.mouse.move(290,340);p.mouse.down()
  for j in range(36):
   p.mouse.move(290+j*20,328-126*math.sin(j*.16+i))
   p.wait_for_timeout(24)
  p.mouse.up();p.wait_for_timeout(950)
  p.mouse.move(640,304);p.mouse.down();p.wait_for_timeout(3100);p.mouse.up();p.wait_for_timeout(1200)
  print('scene',p.locator('#name').text_content())
 p.click('#back');p.wait_for_timeout(1100)
 open('/tmp/audio.webm','wb').write(base64.b64decode(p.evaluate('finish()').split(',')[1]))
 print(p.evaluate("[soundAt,performance.now(),times.length,1000*(times.length-1)/(times.at(-1)-times[0])]"))
 p.context.close();print(p.video.path());b.close()
