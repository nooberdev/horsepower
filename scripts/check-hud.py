"""Inspect HUDShowcase in Edge against a running Bun devmap. PORT defaults to 5186."""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os, re

out = Path("dist/inspection/hud")
out.mkdir(parents=True, exist_ok=True)

with sync_playwright() as api:
    browser = api.chromium.launch(channel="msedge", args=["--enable-gpu", "--ignore-gpu-blocklist"])
    page = browser.new_page(viewport={"width": 1920, "height": 1080})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    # Observe Web Audio at its actual output node, without replacing the audio context.
    # Collect audio statistics separately from the rendered UI.
    page.add_init_script("""
      window.audioRuns = [];
      const play = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        const context = this.context;
        const data = this.buffer.getChannelData(0);
        const peak = data.reduce((max,x)=>Math.max(max,Math.abs(x)),0);
        const run = {peak, running:false};
        window.audioRuns.push(run);
        setTimeout(()=>run.running=context.state==='running',150);
        return play.apply(this,args);
      };
    """)
    key = page.keyboard.press
    click = page.click
    find = page.locator
    page.goto("http://127.0.0.1:" + os.getenv("PORT", "5186"))
    expect(find("#fps")).to_have_text(re.compile("^[0-9]"), timeout=90000)
    expect(find("#notice")).to_be_hidden()
    print("Loaded", page.inner_text("#stats"), flush=True)

    def capture(name):
        page.mouse.move(page.viewport_size['width']//2, page.viewport_size['height']//2)
        page.wait_for_timeout(250)
        page.screenshot(path=out/(name + ".jpg"), quality=94)
        rects = page.evaluate("""() => {
            const visible = {};
            for (const id of ['lab','hearts','noise','objective','black-box','conversation','weapon','dashboard']) {
              const el=document.getElementById(id), r=el.getBoundingClientRect();
              if (r.width && r.height) visible[id]=[r.left,r.top,r.right,r.bottom];
            }
            return visible;
        }""")
        for label,(left,top,right,bottom) in rects.items():
            assert left>=0 and top>=0 and right<=page.viewport_size["width"] and bottom<=page.viewport_size["height"], (name,label,rects)
            for other,(x,y,x2,y2) in rects.items():
                if other!=label and min(right,x2)-max(left,x)>1 and min(bottom,y2)-max(top,y)>1:
                    print("OVERLAP",name,label,other,rects,flush=True)
                    errors.append(name+" "+label+" "+other)
        print(name, list(rects), flush=True)

    def talk(who):
        click("#voices")
        click('[data-talk="'+who+'"]')

    def stop_line():
        if find("#advance").inner_text()=="Completar":
            click("#advance")

    def action(which):
        click("#tests")
        click('[data-action="'+which+'"]')

    review = Path(".impeccable/review")
    if review.exists():
        page.screenshot(path=review/"desktop.png")
        page.set_viewport_size(dict(width=390,height=844))
        page.wait_for_timeout(500)
        page.screenshot(path=review/"mobile.png")
        page.set_viewport_size(dict(width=1920,height=1080))
        page.wait_for_timeout(500)

    for theme in range(1,6):
        click("#themes button:nth-child(%d)" % theme)
        expect(find("#showcase")).to_have_attribute("data-theme", str(theme))
        capture("day-"+str(theme))
    for element in ["weapon","black-box","objective","noise","conversation"]:
        expect(find("#"+element)).to_be_hidden()
    page.mouse.down(button="right")
    expect(find("#weapon")).to_be_visible()
    page.mouse.up(button="right")
    expect(find("#weapon")).to_be_hidden()
    key("f")
    expect(find("#weapon")).to_be_visible()
    expect(find("#rounds")).to_have_text("6")
    key("e")
    expect(find("#charge")).to_have_text("60%")
    expect(find("#cables")).to_have_text("10")
    key("j")
    expect(find("#objective")).to_be_visible()
    talk("tarek")
    key("Space")
    expect(find("#stamina")).to_be_visible()
    capture("pro-active")
    expect(find("#portrait")).to_have_attribute("data-emotion","angry")
    stop_line()
    click("#advance")
    expect(find("#portrait")).to_have_attribute("data-emotion","smug")
    key("1")
    expect(find("#rounds")).to_have_text("6")
    expect(find("#speaker")).to_have_text("Tarek")
    key("Escape")
    expect(find("#conversation")).to_be_hidden()
    for who in ("eelce","seraphina","borin","rumors"):
        talk(who)
        page.wait_for_timeout(300)
        stop_line()
        if who=="rumors":
            expect(find("#conversation")).to_have_attribute("data-node","scrap")
        capture(who)
    key("Escape")
    page.keyboard.down("Shift")
    page.keyboard.down("w")
    expect(find("#stamina")).to_be_visible()
    capture("sprint")
    page.keyboard.up("w")
    page.keyboard.up("Shift")
    expect(find("#stamina")).to_be_hidden(timeout=11000)
    key("t")
    expect(find("#reserve")).to_have_text("/ 13")
    key("g")
    expect(find("#hearts")).to_have_attribute("aria-valuenow","4")
    action("heal")
    expect(find("#hearts")).to_have_attribute("aria-valuenow","5")
    key("q")
    expect(find("#rounds")).to_have_text("2")
    key("q")
    expect(find("#ammo")).to_be_hidden()
    talk("tarek")
    expect(find("#conversation")).to_have_attribute("data-node","lesson")
    talk("sign")
    stop_line()
    capture("sign")
    click("#advance")
    expect(find("#speaker")).to_have_text("Sir Vane")
    key("f")
    expect(find("#rounds")).to_have_text("7")
    page.wait_for_timeout(3300)
    capture("vane")
    expect(find("#speaker")).to_have_text("Eelce Nayrim",timeout=15000)
    expect(find("#rounds")).to_have_text("6")
    expect(find("#objective")).to_have_text("Recoge la llave del portón")
    expect(find("#subtitle")).not_to_have_text("")
    talk("rumors")
    expect(find("#conversation")).to_have_attribute("data-node","vane")
    click("#close-talk")
    click("#options")
    page.select_option("#jump","1")
    key("Escape")
    expect(find("#panel")).to_be_hidden()
    key("l")
    click("#corcel")
    expect(find("#dashboard")).to_be_visible()
    page.keyboard.down("s")
    page.wait_for_function("Number(document.querySelector('#kmh').textContent)>1")
    capture("speed")
    page.keyboard.up("s")
    page.wait_for_timeout(700)
    expect(find("#light-test")).to_have_attribute("aria-pressed","true")
    for theme in range(1,6):
        key(str(theme))
        talk("tarek")
        page.wait_for_timeout(240)
        stop_line()
        capture("forest-"+str(theme))
    audio=page.evaluate("audioRuns")
    print("Audio runs", audio,flush=True)
    assert len(audio)>=14 and all(0.01<a["peak"]<1 and a["running"] for a in audio)
    click("#voices")
    click("#mute")
    talk("tarek")
    page.wait_for_timeout(200)
    assert page.evaluate("audioRuns.length")==len(audio)
    key("v")
    expect(find("#dashboard")).to_be_hidden()
    key("F2")
    expect(find("#lab")).to_be_hidden()
    key("F2")
    key("h")
    expect(find("#hud")).to_be_hidden()
    key("h")
    key("l")
    key("1")
    talk("tarek")
    stop_line()
    key("v")
    for width,height in [(1280,720),(720,480)]:
        page.set_viewport_size(dict(width=width,height=height))
        for theme in range(1,6):
            key(str(theme))
            capture(str(width)+"-"+str(theme))
    key("v")
    action("reset")
    expect(find("#rounds")).to_have_text("7")
    expect(find("#charge")).to_have_text("80%")
    browser.close()
    assert not errors, errors
    print("HUD smoke OK")
