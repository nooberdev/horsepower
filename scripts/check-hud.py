"""Validate the definitive Organic HUD in Edge against a running devmap.

PORT defaults to 5186. The old five-proposal showcase (selector bar, #lab,
HUDShowcase) must be gone: only HUD.ts reading PlayerState is checked here.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
import os, re, time

out = Path("dist/inspection/hud")
out.mkdir(parents=True, exist_ok=True)

with sync_playwright() as api:
    browser = api.chromium.launch(channel="msedge", args=["--enable-gpu", "--ignore-gpu-blocklist"])
    page = browser.new_page(viewport={"width": 1920, "height": 1080})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    # Observe Web Audio at its actual output node, without replacing the audio context.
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
        page.mouse.move(page.viewport_size['width'] // 2, page.viewport_size['height'] // 2)
        page.wait_for_timeout(250)
        page.screenshot(path=out / (name + ".jpg"), quality=94)
        rects = page.evaluate("""() => {
            const visible = {};
            for (const id of ['options','hearts','noise','minimap','objective','black-box','weapon','conversation','dashboard','stamina']) {
              const el=document.getElementById(id), r=el?.getBoundingClientRect();
              if (r && r.width && r.height) visible[id]=[r.left,r.top,r.right,r.bottom];
            }
            return visible;
        }""")
        for label, (left, top, right, bottom) in rects.items():
            assert left >= -1 and top >= -1 and right <= page.viewport_size["width"] + 1 and bottom <= page.viewport_size["height"] + 1, (name, label, rects)
            for other, (x, y, x2, y2) in rects.items():
                if other != label and min(right, x2) - max(left, x) > 1 and min(bottom, y2) - max(top, y) > 1:
                    print("OVERLAP", name, label, other, rects, flush=True)
                    errors.append(name + " " + label + " " + other)
        print(name, list(rects), flush=True)

    def talk(who):
        click("#options")
        expect(find("#panel")).to_be_visible()
        click('[data-talk="' + who + '"]')
        expect(find("#conversation")).to_be_visible()

    def stop_line():
        if find("#advance").inner_text() == "Completar":
            click("#advance")

    # The showcase is gone: one HUD, no selector bar.
    expect(find("#lab")).to_have_count(0)
    expect(find("#themes")).to_have_count(0)
    expect(find("#showcase")).to_have_count(0)
    expect(find("#player-hud")).to_have_class(re.compile(r"\borg(?:anic)?\b"))
    expect(find("#player-hud")).to_be_visible()
    expect(find("#hearts")).to_have_attribute("aria-valuenow", "6")
    expect(find("#hearts > *")).to_have_count(6)
    expect(find("#objective strong")).to_contain_text("Tarek")
    expect(find("#loudness")).to_have_text("Sigilo")
    expect(find("#black-box .battery")).to_have_attribute("aria-valuenow", "80")
    for mat, n in [("chatarra", "12"), ("cables", "8"), ("polvora", "3"), ("plastico", "6")]:
        expect(find("#" + mat)).to_have_text(n)
    expect(find("#weapon-name")).to_have_text("Glock 9 mm")
    expect(find("#rounds")).to_have_text("7")
    expect(find("#reserve")).to_have_text("/ 42")
    capture("inicio")

    # Stamina wheel follows Eelce while sprinting and hides when full again.
    page.keyboard.down("Shift")
    page.keyboard.down("w")
    expect(find("#stamina")).to_be_visible(timeout=8000)
    capture("sprint")
    page.keyboard.up("w")
    page.keyboard.up("Shift")
    expect(find("#stamina")).to_be_hidden(timeout=15000)

    # Q cycles Glock -> Escopeta -> Hoja Sagrada -> Glock; T reloads.
    key("q")
    expect(find("#weapon-name")).to_have_text("Escopeta recortada")
    expect(find("#rounds")).to_have_text("2")
    key("q")
    expect(find("#weapon-name")).to_have_text("Hoja Sagrada del Alba")
    expect(find("#rounds")).to_have_text("0")
    key("q")
    expect(find("#weapon-name")).to_have_text("Glock 9 mm")
    expect(find("#rounds")).to_have_text("7")

    # Conversation: complete a line, advance, close with Esc.
    talk("tarek")
    expect(find("#speaker")).to_have_text("Tarek")
    click("#advance")  # Completar (or next line if it was already revealed)
    page.wait_for_timeout(300)
    expect(find("#subtitle")).not_to_have_text("")
    capture("tarek")
    for who in ("eelce", "seraphina", "borin", "rumors"):
        page.keyboard.press("Escape")
        talk(who)
        page.wait_for_timeout(300)
        stop_line()
        capture(who)
    key("Escape")
    expect(find("#conversation")).to_be_hidden()

    # Cartel y Sir Vane: Eelce interrupts, a Glock round is spent, then T reloads.
    talk("sign")
    stop_line()
    capture("sign")
    deadline = time.time() + 45
    while time.time() < deadline:
        if find("#conversation").is_hidden() or find("#speaker").inner_text() == "Eelce Nayrim":
            break
        click("#advance")  # Completar while reading, Siguiente/Continuar after
        page.wait_for_timeout(700)
    expect(find("#speaker")).to_have_text("Eelce Nayrim", timeout=5000)
    expect(find("#rounds")).to_have_text("6")
    expect(find("#objective strong")).to_have_text("Recoge la llave del portón")
    capture("vane")
    key("Escape")
    expect(find("#conversation")).to_be_hidden()
    key("t")
    expect(find("#rounds")).to_have_text("7")
    expect(find("#reserve")).to_have_text("/ 41")

    # Panel toggles with the button and Esc.
    click("#options")
    expect(find("#panel")).to_be_visible()
    key("Escape")
    expect(find("#panel")).to_be_hidden()

    # El Corcel dashboard while moving; V hides it again.
    key("v")
    expect(find("#dashboard")).to_be_visible()
    page.keyboard.down("s")
    page.wait_for_function("Number(document.querySelector('#kmh').textContent)>1", timeout=10000)
    capture("speed")
    page.keyboard.up("s")
    key("v")
    expect(find("#dashboard")).to_be_hidden()

    # Minimap wide toggle (M) and interface hide (H) keep working.
    key("m")
    capture("minimap-wide")
    key("m")
    key("h")
    expect(find("#hud")).to_be_hidden()
    key("h")
    expect(find("#hud")).to_be_visible()

    # Small viewport: HUD must still fit without overlaps.
    page.set_viewport_size(dict(width=800, height=450))
    page.wait_for_timeout(600)
    capture("small")

    # Voices actually played, and muting stops new runs.
    audio = page.evaluate("audioRuns")
    print("Audio runs", audio, flush=True)
    assert len(audio) >= 4 and all(0.01 < a["peak"] < 1 and a["running"] for a in audio), audio
    click("#options")
    click("#mute")
    expect(find("#mute")).to_have_attribute("aria-pressed", "true")
    before = page.evaluate("audioRuns.length")
    click('[data-talk="tarek"]')
    page.wait_for_timeout(600)
    assert page.evaluate("audioRuns.length") == before
    key("Escape")

    browser.close()
    assert not errors, errors
    print("HUD Orgánico smoke OK")