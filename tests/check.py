from playwright.sync_api import sync_playwright
import sys
url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(390,844),(320,568),(844,390),(1440,900)]:
  errors=[]
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=True,is_mobile=w<1000)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
  p.goto(url);p.wait_for_timeout(850)
  p.screenshot(path=f'/tmp/cover{w}.jpg')
  p.tap('.nav button:last-child');assert p.inner_text('#name')=='星辰之隙'
  p.tap('#menu');p.tap('#list button:last-child');assert p.inner_text('#name')=='浮生之树'
  p.tap('#sound');assert p.get_attribute('#sound','aria-pressed')=='true'
  p.tap('#enter');p.touchscreen.tap(w*.45,h*.47)
  p.wait_for_timeout(1000);p.screenshot(path=f'/tmp/dream{w}.jpg')
  p.tap('#back');p.keyboard.press('ArrowRight');assert p.inner_text('#name')=='赤月之海'
  p.tap('#sound');assert p.get_attribute('#sound','aria-pressed')=='false'
  print(w,h,errors);assert not errors;p.close()
 b.close()
