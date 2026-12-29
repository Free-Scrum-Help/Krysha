"""Run with python tools/test-doors-hud.py and Playwright. Set CHROME to use a local browser."""
import functools
import http.server
import os
import pathlib
import threading

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def doors(page):
    page.evaluate("() => __k.begin(true)")
    for venue in ['bar', 'casino', 'store', 'bank', 'studio']:
        result = page.evaluate("""async id => {
            const G = __k;
            async function cross(action) {
                const done = action();
                for (let i = 0; i < 5; i++) G.tick(1 / 30);
                await done;
            }
            await cross(() => G.halls.enter(id, {quick:true}));
            const first = G.mods.trade.uses()[0]?.label;
            const expected = G.hall.out;
            const entered = G.hall.id;
            await cross(() => G.halls.leave({quick:true}));
            return [entered, first, expected, !!G.hall];
        }""", venue)
        assert result == [venue, result[2], result[2], False], result
        print('Exit first at', venue)


def layout(page):
    page.evaluate("""async () => {
        const job = document.querySelector('#job'), pager = document.querySelector('#pager');
        job.classList.add('on');
        job.querySelector('small').textContent = 'Next: The photograph';
        job.querySelector('p').textContent = 'A man with red hair’s been asking for you at the Ryumochnaya, the bar down the steps at the end of your building. He says he’s paying.';
        pager.querySelector('p').textContent = 'Somebody with a ! over them could do with a hand. There are a hundred favours in this town.';
        await document.fonts.ready;
    }""")
    for width, height in [(640, 360), (800, 450), (960, 540), (1280, 720)]:
        page.set_viewport_size({'width': width, 'height': height})
        for active in [True, False]:
            visible, overlaps, centred = page.evaluate("""async active => {
                const job = document.querySelector('#job'), pager = document.querySelector('#pager');
                pager.classList.toggle('on', active);
                await Promise.all([job, pager].flatMap(el => el.getAnimations().map(a => a.finished)));
                const a = job.getBoundingClientRect(), b = pager.getBoundingClientRect();
                const style = getComputedStyle(job);
                return [style.visibility === 'visible' && +style.opacity > 0,
                        a.right > b.left && a.bottom > b.top,
                        Math.abs(a.left + a.right - innerWidth) < 1];
            }""", active)
            assert visible == (not active or width > 760), (width, active, visible)
            assert not (active and visible and overlaps), width
            assert active or centred, width
        print('Pager and objective at', width, height)


with http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))) as server, sync_playwright() as pw:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    chrome = os.environ.get('CHROME', '/usr/bin/google-chrome')
    browser = pw.chromium.launch(executable_path=chrome if os.path.exists(chrome) else None,
                                 args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    page = browser.new_page(viewport={'width': 800, 'height': 450})
    page.add_init_script("""localStorage.setItem('krysha.quality', '0');
        localStorage.setItem('krysha.save', JSON.stringify({v:1, plot:3, job:17, m:20, hour:12, x:-120, z:-12}));""")
    page.goto(f'http://127.0.0.1:{server.server_port}/?dev')
    page.wait_for_selector('.menu .big', timeout=180000)
    doors(page)
    layout(page)
    browser.close()
    server.shutdown()
print('No problems.')
