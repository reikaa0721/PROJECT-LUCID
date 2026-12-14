"""Compare the same local browser conditions, with recording disabled."""
from playwright.sync_api import sync_playwright
import sys,json
urls=sys.argv[1:] or ['http://localhost:3000']
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for w,h,d in [(1280,720,1),(390,844,3)]:
        for url in urls:
            p=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=d)
            p.goto(url)
            p.click('#enter')
            for i in range(5):
                if i:
                    p.keyboard.press('ArrowRight')
                data=p.evaluate("""async () => {
                    const start=performance.now(), deltas=[], crossing=[];
                    let last;
                    await new Promise(done=>{
                        function frame(ts) {
                            const age=ts-start;
                            if (last) (age<1700?crossing:deltas).push(ts-last)
                            last=ts
                            if(age>=5200)done()
                            else requestAnimationFrame(frame)
                        }
                        requestAnimationFrame(frame)
                    })
                    deltas.sort((a,b)=>a-b);
                    return {name:document.querySelector('#name').textContent, px:[world.width,world.height],
                      fps:+(1000*deltas.length/deltas.reduce((a,b)=>a+b,0)).toFixed(1),
                      p95:Math.round(deltas[Math.floor(deltas.length*.95)]),worst:Math.round(Math.max(...deltas)),introMax:Math.round(Math.max(...crossing))}
                }""")
                print(w,url,json.dumps(data,ensure_ascii=False),flush=True)
            p.close()
    b.close()
