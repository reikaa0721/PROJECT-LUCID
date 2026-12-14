"""Five-phrase compatibility, takeover, reduced motion, silence and return."""
from playwright.sync_api import sync_playwright
import sys,math
url=(sys.argv[1] if len(sys.argv)>1 else "http://localhost:3000").rstrip("/")+"/"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path="/usr/bin/chromium",args=["--no-sandbox"])
    errors=[]
    def opened(fragment="",**settings):
        p=b.new_page(**settings)
        p.set_default_timeout(9500)
        p.on("pageerror",lambda e:errors.append(str(e)))
        p.on("response",lambda r:errors.append(r.url) if r.status>=400 else None)
        p.add_init_script("""const connect=AudioNode.prototype.connect;
        AudioNode.prototype.connect=function(to,...args){
          if(to===this.context.destination)window.output=this;
          return connect.call(this,to,...args)
        };""")
        p.goto(url+fragment)
        return p
    p=opened("#voyage",viewport=dict(width=960,height=540))
    print("Maximum #song2 length",p.evaluate("""async()=>{
      const {encode,decode}=await import('./letter.js');
      const bank=Array.from({length:5},(_,i)=>Array.from({length:52},(_,j)=>({
        x:Math.max(0,Math.min(1,(j%8)/7+(i-2)*.0001)),y:j/51,t:j===51?8:j*.115
      })));
      const hash=encode(bank), out=decode(hash);
      if(hash.length!==1054||encode(out)!==hash||out.length!==5) throw Error("song2");
      for(const h of [hash.slice(0,-1),hash+"X","#song2=AAAAAAA",hash.replace("song2","song"),"#song2=BAAA---",hash.slice(0,91)])
        if(decode(h))throw Error("corrupt letter accepted");
      return hash.length
    }"""))
    assert not p.evaluate("performance.getEntriesByType('resource').some(r=>r.name.endsWith('dawn.webp'))")
    p.click("#enter")
    p.wait_for_function("document.body.classList.contains('quiet')")
    p.mouse.move(156,283)
    assert p.get_attribute("#tour","aria-pressed")=="true"
    p.wait_for_function("!document.body.classList.contains('quiet')")
    p.mouse.click(156,283)
    assert p.get_attribute("#tour","aria-pressed")=="false"
    p.click("#sound")
    p.wait_for_function("output.gain.value<0.0001")
    for i in range(5):
        if i:p.keyboard.press("ArrowRight")
        p.mouse.move(125,182);p.mouse.down()
        for j in range(9):
            p.mouse.move(125+71*j,182+math.sin(j*.42+i)*86)
            p.wait_for_timeout(42)
        p.mouse.up()
    assert p.inner_text("#name")=="镜海生花"
    assert p.evaluate("output.gain.value<.0001")
    p.click("#share")
    link=p.input_value("#link")
    assert link.startswith(url+"#song2=") and p.locator("#chart polyline").count()==5
    print("five gestures",link)
    p.click("#seal");p.click("#sound")
    p.wait_for_function("output.gain.value>.43")
    p.click("#echo");assert p.get_attribute("#echo","aria-pressed")=="true"
    p.click("#echo");p.mouse.click(456,295);p.keyboard.down("Space")
    p.wait_for_function("document.querySelector('#name').textContent==='赤月之海'")
    p.keyboard.up("Space")
    p.close()
    q=opened(link.split("/")[-1],viewport=dict(width=390,height=844),reduced_motion="reduce",has_touch=True,is_mobile=True)
    assert q.inner_text("#name")=="鲸落星河"
    q.tap("#enter")
    assert q.get_attribute("#echo","aria-pressed")=="true"
    q.locator('#echo[aria-pressed=false]').wait_for(timeout=28000)
    q.tap("#share");assert q.input_value("#link")==link;q.tap("#seal")
    q.keyboard.press("ArrowRight")
    q.tap("#echo")
    q.wait_for_timeout(700)
    with q.expect_download() as download:q.tap("#still")
    assert "镜海生花" in download.value.suggested_filename
    assert download.value.path().read_bytes().startswith(b"\x89PNG")
    q.goto(url+"#song2=AAAAAAA")
    q.wait_for_function("document.querySelector('#name').textContent==='赤月之海'")
    assert "梦笺不完整" in q.inner_text("#notice")
    q.close()
    r=opened("#bloom",viewport=dict(width=320,height=568),has_touch=True,is_mobile=True)
    assert r.inner_text("#name")=="镜海生花"
    r.tap("#enter")
    r.touchscreen.tap(170,180)
    r.set_viewport_size(dict(width=568,height=320))
    r.tap("#menu");assert r.locator("#list button").count()==5;r.tap("#list button:first-child")
    assert r.inner_text("#name")=="赤月之海"
    print("lazy backdrop, tour controls, mute, echo, Space, replay, touch, PNG, rotation",errors)
    b.close()
    assert not errors
