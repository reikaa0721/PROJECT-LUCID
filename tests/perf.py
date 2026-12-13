from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h,d in [(1280,720,1),(390,844,3)]:
  p=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=d)
  p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000')
  p.click('#enter');p.wait_for_timeout(1000)
  print(w,p.evaluate("""()=>new Promise(done=>{
  let a=[];function f(t){a.push(t);if(t-a[0]>4500)done([world.width,world.height,1000*(a.length-1)/(t-a[0])]);else requestAnimationFrame(f)}requestAnimationFrame(f)})"""))
  p.close()
 b.close()
