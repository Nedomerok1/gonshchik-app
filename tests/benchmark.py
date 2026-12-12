"""Optional local renderer comparison. Requires Playwright Python and Chromium."""
from pathlib import Path
from shutil import which
from statistics import median
from subprocess import check_output
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


def measure(browser, revision):
    html = (check_output(["git", "show", revision + ":index.html"], cwd=ROOT).decode()
            if revision else (ROOT / "index.html").read_text())
    # Only the isolated copy gets a map selector and fixed daytime.
    html = html.replace("currentTod=['day','dawn','sunset','night'][Math.random()*4|0]",
                        "currentTod='day'")
    html = html.replace("function start(){if(window.__mapLoad",
                        "window.testMap=m=>{selectedMap=m;start()};function start(){if(window.__mapLoad")
    page = browser.new_page(viewport={"width": 844, "height": 390}, device_scale_factor=3,
                            is_mobile=True, has_touch=True, service_workers="block")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("**/*", lambda r: r.abort())
    page.route("http://localhost/", lambda r: r.fulfill(content_type="text/html", body=html))
    page.route("http://localhost/three.min.js", lambda r: r.fulfill(path=ROOT / "three.min.js"))
    page.add_init_script("""let seed=411;
        Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)""")
    page.goto("http://localhost/", timeout=90000)
    page.evaluate("""()=>{
        window.frameSamples=[];
        const r=__PF.main, draw=r.render;
        r.render=function(scene,camera){
            const t=performance.now();
            draw.call(this,scene,camera);
            frameSamples.push([t,r.info.render.calls,r.getPixelRatio()]);
        };
    }""")
    for name in ("menu", "city", "village"):
        if name != "menu":
            page.evaluate("m=>testMap(m)", name)
        page.wait_for_timeout(5000)
        page.evaluate("frameSamples.length=0")
        page.wait_for_timeout(5000)
        frames = page.evaluate("frameSamples")
        assert not errors and len(frames)>1, (errors, frames)
        fps = 1000*(len(frames)-1)/(frames[-1][0]-frames[0][0])
        print(revision or "working tree", name, "frames", len(frames), "FPS", round(fps,2),
              "median calls", median(f[1] for f in frames), "last DPR", frames[-1][2], flush=True)
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        for ref in ("rollback-before-mobile-v339", None):
            chromium = pw.chromium.launch(executable_path=which("chromium"),
                                          args=["--enable-unsafe-swiftshader", "--use-angle=swiftshader"])
            measure(chromium, ref)
            chromium.close()
