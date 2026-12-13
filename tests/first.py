from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=1280,height=720),record_video_dir='/tmp/v',record_video_size=dict(width=960,height=540))
 p.on('pageerror',lambda e:print(e))
 p.goto('http://localhost:3000');p.wait_for_timeout(1500);p.screenshot(path='/tmp/start.jpg')
 p.click('#enter');p.wait_for_timeout(1500);p.mouse.move(850,350);p.mouse.down();p.wait_for_timeout(3500);p.mouse.up();p.wait_for_timeout(900)
 p.context.close();print(p.video.path())
 p=b.new_page(viewport=dict(width=390,height=844));p.goto('http://localhost:3000');p.wait_for_timeout(600);p.screenshot(path='/tmp/mob.jpg');b.close()
