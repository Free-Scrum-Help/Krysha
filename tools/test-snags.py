"""Things that have gone wrong once, and mustn't again: somebody the story needs under a car, a bus that's burnt out before you've got in it, a graphics card that forgets everything, a file that doesn't come first time.
   python tools/test-snags.py
"""
import functools, http.server, json, os, pathlib, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_port}/?dev'
bad = []; START = dict(v=1, m=18, day=4, job=20, plot=3, hour=13, usd=6000, x=-110, z=-42, jacket='leather', muscle=5)
def ok(name, good, note=''):
    print('ok   ' if good else 'WRONG', name, note, flush=True)
    if not good: bad.append(f'{name} {note}')
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    def page(fail=None, times=0):
        c = b.new_context(viewport={'width': 640, 'height': 360}); c.add_init_script(f"localStorage.setItem('krysha.quality','1');localStorage.setItem('krysha.save',{json.dumps(json.dumps(START))})"); p = c.new_page(); p.set_default_timeout(180000); n = {}
        def drop(r):
            u = r.request.url; n[u] = n.get(u, 0) + 1; r.abort() if n[u] <= times else r.continue_()
        if fail: p.route(fail, drop)
        else: p.on('pageerror', lambda e: bad.append(str(e.stack or e)))
        p.goto(URL); return p
    p = page(); p.wait_for_selector('.menu .big'); p.evaluate('()=>{__k.begin(true)}'); p.wait_for_timeout(1800); ev = p.evaluate; ev("()=>{const G=__k;G.raidless=true;G.empty=true;window.run=(s)=>{for(let i=0;i<s*30;i++)G.tick(1/30)};window.st=G.mods.stage;run(1)}")
    # A car at 15 metres a second, and somebody standing in front of it
    HIT = """(kind)=>{const G=__k,y=G.you,N=G.mods.crowd.Npc;y.x=-142.6;y.z=-60;G.you.z=-60;for(const n of [...G.folk])n.remove();for(const c of [...G.garage.all])G.garage.remove(c);st.now.job={id:'x'};const n=new N('woman',-142.6,-40,{keep:true,safe:kind!=='passer-by',mode:'stand'}),c=G.garage.make('volga',-142.6,-52,0);if(kind==='chased')st.doing('chase',n);let was=0;for(let i=0;i<45;i++){c.vx=0;c.vz=15;G.tick(1/30);was=Math.max(was,n.down?1:0)}st.now.job=null;st.doing('');G.garage.remove(c);const d=n.down;if(!n.gone)n.remove();return [!!was,!!d]}"""
    ok('a car goes round somebody the story needs', ev(HIT, 'needed') == [False, False]); ok('but not a passer-by', ev(HIT, 'passer-by')[0]); ok('and not somebody you’re chasing', ev(HIT, 'chased')[0])
    r = ev("""async()=>{const G=__k,y=G.you,c=G.garage.make('bus',y.x+30,y.z,0);st.now.job={id:'x'};st.now.stop=false;st.steer(c,{x:y.x-50,z:y.z});const to=Math.abs((G.mark?.x??0)-c.x)<1;let how='';st.aboard(c).then(()=>how='in',()=>how='lost');run(.3);await 0;const still=how;c.hp=0;run(.3);await new Promise(r=>setTimeout(r,20));const why=st.now.why;st.now.job=null;st.now.stop=false;st.now.why='';G.garage.remove(c);return [to,still,how,why]}""")
    ok('the arrow points back to the bus you got out of', r[0]); ok('and if it burns, you lose the job instead of looking for it for ever', r[1:3] == ['', 'lost'], r)
    r = ev("""async()=>{const G=__k;let a=0,b='';G.waits.push(()=>{G.waits.push(()=>{a=1;return true});return true});run(.2);st.now.stop=false;st.until(()=>{throw Error('x')}).catch(()=>b='caught');run(.2);await new Promise(r=>setTimeout(r,20));const t=G.time;run(.5);return [a,b,G.time>t]}"""); ok('one wait can start another, and a broken one doesn’t stop the clock', r == [1, 'caught', True], r)
    SEE = "()=>{const G=__k,L=G.look;L.camera.updateMatrixWorld();for(let i=0;i<3;i++){G.tick(1/30);G.draw(1/30)}const c=document.createElement('canvas');c.width=64;c.height=36;const g=c.getContext('2d');g.drawImage(L.canvas,0,0,64,36);const s=(y0,y1)=>{const d=g.getImageData(0,y0,64,y1-y0).data;let t=0;for(let i=0;i<d.length;i+=4)t+=d[i]+d[i+1]+d[i+2];return t/(d.length*.75)};return [s(0,10),s(24,36)]}"
    ev("()=>{const G=__k;G.mods.player.cam.pitch=.05}"); one = ev(SEE); lost = ev("async()=>{const G=__k,x=G.look.r.getContext().getExtension('WEBGL_lose_context');x.loseContext();await new Promise(r=>setTimeout(r,300));const m=G.mode;x.restoreContext();await new Promise(r=>setTimeout(r,600));G.resume();return m}"); two = ev(SEE)
    ok('the game waits when the graphics card’s gone', lost == 'pause', lost); ok('and the sky and the light come back with it', all(abs(i - j) < 9 for i, j in zip(one, two)), [[round(v) for v in q] for q in (one, two)])
    p.context.close(); p = page('**/models/*.bin', 2); p.wait_for_selector('.menu .big'); ok('files that fail twice still arrive', True); p.context.close()
    p = page('**/models/people.bin', 99) if (ROOT / 'models/people.bin').exists() else page('**/models/*.webp', 99); p.wait_for_function("()=>/didn’t arrive/.test(document.querySelector('#screen').textContent)"); ok('and one that never does gets a message, and a way to try again', p.locator('#screen .big').count() == 1); b.close()
print('No problems.' if not bad else 'PROBLEMS:\n' + '\n'.join(bad)); raise SystemExit(bool(bad))
