"""Run against bun run preview with Playwright and Microsoft Edge."""
from playwright.sync_api import sync_playwright,expect
import os,sys,subprocess,time,atexit,re
from pathlib import Path
out=Path('dist/inspection')
out.mkdir(exist_ok=True)
with sync_playwright() as p:
    width=int(os.getenv("WIDTH",1280))
    app=None
    if os.getenv('DESKTOP'):
        app=subprocess.Popen(['src-tauri/target/release/horsepower.exe'],env={**os.environ,
            'WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS':'--remote-debugging-port=9538 --remote-debugging-address=127.0.0.1'})
        atexit.register(lambda: app.terminate() if app.poll() is None else None)
        try:
            for attempt in range(60):
                try:
                    browser=p.chromium.connect_over_cdp('http://127.0.0.1:9538',timeout=1500)
                    break
                except Exception:
                    time.sleep(.25)
            page=browser.contexts[0].pages[0]
            assert 'tauri' in page.url or page.url=='about:blank'
        except Exception:
            app.terminate()
            raise
    else:
        browser=p.chromium.launch(channel="msedge",args=['--enable-gpu','--ignore-gpu-blocklist'])
        page=browser.new_page(viewport={'width':width,'height':width*9//16})
    page.on("pageerror",lambda e: print(e))
    page.on("console",lambda m: print(m.text[:800]) if m.type in ['error','warning'] else None)
    if not app: page.goto('http://127.0.0.1:'+os.getenv('PORT','5186')+'/')
    expect(page.locator('#fps')).to_have_text(re.compile('^[0-9]'),timeout=90000)
    page.on("response",lambda r:print(r.status,r.url) if r.status>=400 else None)
    page.wait_for_selector('#notice',state='hidden',timeout=60000)
    print(page.evaluate("""()=>{let g=document.querySelector('canvas').getContext('webgl2');return g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}"""))
    page.click('#options')
    for mode in sys.argv[1:]:
        if mode.startswith('bench'):
            page.click('#benchmark')
            expect(page.locator('#result')).to_contain_text('p95',timeout=40000)
            print(mode,page.inner_text('#result'))
        elif '=' in mode:
            name,value=mode.split('=')
            page.select_option('#'+name,value)
        else:
            page.select_option('#jump',mode[0])
            page.keyboard.press('h')
            if 'v' in mode: page.keyboard.press('v')
            if 'a' in mode: page.mouse.move(740,210);page.mouse.down(button='right')
            if 'c' in mode:
                page.mouse.move(500,250)
                page.mouse.down(button='middle')
                page.mouse.move(443,179,steps=10)
                page.mouse.up(button='middle')
            page.wait_for_timeout(2100)
            if 'm' in mode:
                page.keyboard.down('w')
                print(mode,page.evaluate("""async()=>{
                  const intervals=[],start=performance.now()
                  let last=start
                  while(last-start<2200){
                    const now=await new Promise(requestAnimationFrame)
                    if(now>last)intervals.push(now-last)
                    last=now
                  }
                  intervals.sort((a,b)=>a-b)
                  return {fps:Math.round(intervals.length*1000/(last-start)),p95:intervals[Math.ceil(intervals.length*.95)-1],...document.querySelector('canvas').dataset}
                }"""))
                page.keyboard.up('w')
            page.screenshot(path=out/(mode+'.jpg'),quality=94)
            print(mode,page.locator('#fps').text_content())
            if 'v' in mode: page.keyboard.press('v')
            if 'a' in mode: page.mouse.up(button='right')
            page.keyboard.press('h')
    if app:
        page.close()
        if app.poll() is None: app.terminate()
    else: browser.close()
