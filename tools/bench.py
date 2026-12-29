"""What the Moscow tests stand on: serves the game, opens it in Chrome without letting it run by itself, and winds it on by hand."""
import http.server,functools,json,threading,time,sys,os
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.bin':'application/octet-stream','.webp':'image/webp'}
    def log_message(s,*a): pass
    def end_headers(s): s.send_header('Cache-Control','no-store'); super().end_headers()
ROOT=os.environ.get('ROOT',os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT)); threading.Thread(target=srv.serve_forever,daemon=True).start(); U=f'http://127.0.0.1:{srv.server_port}/?dev'
RUN="""async([secs,js,stop])=>{const G=__k,S=G.S(),f=new Function('G','S',js||''),u=new Function('G','S','return '+(stop||'false'));let i=0;for(;i<secs*30;i++){f(G,S);G.tick(1/30);if(i%3==0)await new Promise(r=>setTimeout(r,0));if(u(G,S))break}return i/30}"""
class Game:
    def __init__(s,pw,w=1280,h=720,q=0,save=None,**k):
        s.E=[]; s.b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']); s.c=s.b.new_context(viewport={'width':w,'height':h},**k); s.c.add_init_script(f"if(!localStorage.getItem('krysha.quality'))localStorage.setItem('krysha.quality','{q}')"); 
        if save: s.c.add_init_script(f"if(!sessionStorage.did){{sessionStorage.did=1;localStorage.setItem('krysha.save',{save!r})}}")
        p=s.p=s.c.new_page(); p.set_default_timeout(200000)
        p.on('pageerror',lambda e:s.E.append('PAGE '+str(e.stack or e)[:900])); p.on('console',lambda m:s.E.append('CON '+m.text[:500]) if (m.type=='error' and 'KHR_parallel' not in m.text) else None)
        p.goto(U); t=time.time()
        try: p.wait_for_function("()=>window.__k&&__k.begin&&document.querySelector('.menu .big')",timeout=60000)
        except Exception: print('NOT UP',s.E[:4]); s.b.close(); raise SystemExit(1)
        print('up in',round(time.time()-t,1),s.E[:3],flush=True)
    def start(s,carry=False): s.p.evaluate(f"()=>{{__k.begin({str(carry).lower()})}}"); s.p.wait_for_timeout(1800); s.run(.3)
    def run(s,secs,js='',stop=''): return s.p.evaluate(RUN,[secs,js,stop])
    def ev(s,js): return s.p.evaluate(js)
    def draw(s,n=2): s.p.evaluate(f"()=>{{for(let i=0;i<{n};i++)__k.draw(1/30)}}")
    def shot(s,name,**k): s.draw(); s.p.screenshot(path=name,**k)
    def close(s): print('errors',s.E[:6]); s.b.close()
# A saved game in Moscow, with whatever you want in it
def moscow(pw, q=1, w=1280, h=720, job=1, **k): return Game(pw, w, h, q=q, save=json.dumps({**dict(v=1, plot=3, town='moscow', m=105, day=1, hour=11, usd=900, flags={}, x=0, z=0), 'job': job, **k}))
