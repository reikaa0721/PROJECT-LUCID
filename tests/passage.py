from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=b.new_page(viewport=dict(width=1280,height=720))
    p.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:3000')
    p.click('#enter')
    p.mouse.move(640,360)
    for name in ['星辰之隙','浮生之树','鲸落星河','镜海生花','赤月之海']*3:
        p.mouse.down()
        p.wait_for_function("n=>document.querySelector('#name').textContent===n",arg=name,timeout=7000)
        p.mouse.up()
        print(name)
    p.keyboard.press('Escape')
    assert p.is_visible('#enter')
    b.close()
