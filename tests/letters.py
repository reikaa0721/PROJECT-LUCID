"""Run against a local static server or the production URL."""
from playwright.sync_api import sync_playwright
import math,sys
root=(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000').rstrip('/')+'/'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    failures=[]
    def watch(page):
        page.on('pageerror', lambda e:failures.append(str(e)))
        page.on('response', lambda r:failures.append(r.url) if r.status>=400 else None)
        page.set_default_timeout(8500)
    p=b.new_page(viewport=dict(width=990,height=610),permissions=['clipboard-read','clipboard-write'])
    watch(p)
    p.goto(root)
    # Worst case round trip. Probe both sides of each pitch boundary.
    print('encoded length',p.evaluate("""async ()=>{
      const {encode,decode}=await import('./letter.js');
      const bank=Array.from({length:4},(_,i)=>Array.from({length:52},(_,j)=>({
        x:Math.max(0,Math.min(1,(j%8)/7+(i-2)*.0001)),y:j/51,t:j===51?8:j*.115
      })));
      const url=encode(bank), b=decode(url), key=x=>Math.min(6,Math.floor(x*7));
      if(url.length!==844||encode(b)!==url)throw Error('bad size');
      for(let i=0;i<4;i++)bank[i].forEach((v,j)=>{
        const r=b[i][j];
        if(key(v.x)!==key(r.x)||Math.abs(v.x-r.x)>.004||Math.abs(v.t-r.t)>.0161)throw Error('bad note')
      });
      for(let h of ['#song=//////','#song=AAAAAA','#song=___AAA','#song='+'A'.repeat(839),url.slice(0,-4)])
        if(decode(h))throw Error('malformed score accepted');
      return url.length;
    }"""))
    p.click('#tour')
    p.mouse.click(360,275)
    assert p.get_attribute('#tour','aria-pressed')=='false'
    assert not p.is_visible('#share')
    for i in range(3):
        if i:
            p.keyboard.press('ArrowRight')
            p.wait_for_timeout(1450)
        p.mouse.move(150,277)
        p.mouse.down()
        for j in range(21):
            p.mouse.move(150+j*34,277-105*math.sin(j*.34+i))
            p.wait_for_timeout(40)
        p.mouse.up()
        p.wait_for_selector('#share')
    p.click('#share')
    assert p.locator('#chart polyline').count()==3
    link=p.input_value('#link')
    assert link.startswith(root+'#song=')
    p.click('#copy')
    p.locator('#copy').get_by_text('已复制').wait_for()
    assert p.evaluate('navigator.clipboard.readText()')==link
    p.screenshot(path='/tmp/sent5.jpg')
    p.keyboard.press('Escape')
    assert p.is_visible('#back') and not p.is_visible('#letter')
    p.click('#tour')
    p.wait_for_timeout(2900)
    p.click('#tour')
    p.click('#share')
    assert link==p.input_value('#link'), 'built-in tour overwrote user notes'
    p.close()
    print('sent',link)
    q=b.new_page(viewport=dict(width=320,height=568),has_touch=True,is_mobile=True,reduced_motion="reduce")
    watch(q)
    q.goto(link)
    assert q.inner_text('#name')=='鲸落星河'
    assert q.inner_text('#enter').strip()=='聆听梦笺'
    q.tap('#enter')
    assert q.get_attribute('#echo','aria-pressed')=='true'
    q.wait_for_timeout(2100)
    q.screenshot(path='/tmp/received5.jpg')
    q.tap('#share')
    assert q.input_value('#link')==link
    q.screenshot(path='/tmp/small5.jpg')
    q.tap('#seal')
    q.locator('#echo[aria-pressed=false]').wait_for(timeout=22000)
    q.tap('#echo')
    assert q.get_attribute('#echo','aria-pressed')=='true'
    q.tap('#echo')
    with q.expect_download() as d:
        q.tap('#still')
    assert d.value.path().read_bytes().startswith(b'\x89PNG')
    q.set_viewport_size(dict(width=568,height=320))
    q.tap('#share')
    q.screenshot(path='/tmp/wide5.jpg')
    q.tap('#seal')
    q.goto(root+'#song=broken')
    assert q.inner_text('#name')=='赤月之海'
    print('roundtrip, touch, rotation, PNG and malformed fallback',failures)
    b.close()
    assert not failures
