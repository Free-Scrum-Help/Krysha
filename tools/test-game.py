"""Has a bot live through the whole story in a real browser, and says what it saw.
   pip install playwright, then:  python tools/test-game.py [which choice to prefer: 0, 1 or 2]
"""
import functools, http.server, os, pathlib, sys, threading, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; PREFER = int(sys.argv[1]) if len(sys.argv) > 1 else 0; BOT = (ROOT / 'tools/bot.js').read_text(); CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
RUN = """async([n,js,un])=>{const G=__k,f=new Function('G','S','far',js),u=new Function('G','S','far','return '+un),far=(a,b,c,d)=>Math.hypot(a-c,b-d);let i=0;for(;i<n;i++){f(G,G.S(),far);G.tick(1/30);if(i%4==0)await new Promise(r=>setTimeout(r,0));if(u(G,G.S(),far))break}return i/30}"""
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': 640, 'height': 360}); c.add_init_script("localStorage.setItem('krysha.quality','0')"); p = c.new_page(); bad = []
    p.on('pageerror', lambda e: bad.append(str(e))); p.on('console', lambda m: bad.append(m.text) if m.type == 'error' else None); p.goto(f'http://127.0.0.1:{srv.server_port}/?dev'); p.wait_for_selector('text=Get off the train'); p.click('text=Get off the train'); time.sleep(1.5); jobs = p.evaluate('__k.story.jobs'); ended = None
    for i in range(jobs):
        t = p.evaluate(RUN, [30 * 600, f'G.bot&&(G.bot.choose={PREFER});if(S.usd<4000)S.usd=4000;' + BOT, f"S.job>{i}||S.flags.end||G.oops"]); at = p.evaluate('[__k.S().job,__k.S().flags.end||"",__k.oops||""]'); done = at[0] > i or at[1]; print('ok   ' if done and not at[2] else 'WRONG', f'job {i + 1} of {jobs}, {t:.0f} seconds', at[1])
        if not done or at[2]: bad.append(f'job {i + 1} never finished {at[2]}'); break
        if at[1]: ended = at[1]; break
    if not ended: bad.append('it never ended')
print('Ending:', ended); print('\n'.join(['WRONG ' + x[:300] for x in bad]) or 'No problems.'); sys.exit(bool(bad))
