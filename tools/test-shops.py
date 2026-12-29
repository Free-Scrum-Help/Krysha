"""Goes shopping in a real browser: buys clothes, a car, work on it and every home, saves, comes back, and checks it's all still there. Then jumps over things.
   pip install playwright, then:  python tools/test-shops.py
"""
import functools, http.server, json, os, pathlib, sys, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start(); URL = f'http://127.0.0.1:{srv.server_port}/?dev'
bad = []
def ok(what, yes):
    print('ok   ' if yes else 'WRONG', what, flush=True)
    if not yes: bad.append(what)
RUN = "async([secs,js,stop])=>{const G=__k,S=G.S(),f=new Function('G','S',js||''),u=new Function('G','S','return '+(stop||'false'));let i=0;for(;i<secs*30;i++){f(G,S);G.tick(1/30);if(i%2==0)await new Promise(r=>setTimeout(r,4));if(u(G,S))break}return i/30}"
# An old save, from when there were roubles and a calendar
OLD = dict(v=1, m=14, job=12, plot=3, hour=14, rub=6840000, usd=112000, hp=40, jacket='leather', cars=['kopeyka'], car='kopeyka', trained=14, x=0, z=0, roofs=dict(zina=dict(by='you', share=.2, mood=70, due=40)), flags=dict(asked=True, keeprub=True))
WAIT = "async([secs,stop])=>{const G=__k,S=G.S(),u=new Function('G','S','return '+stop),t=performance.now();while(!u(G,S)&&performance.now()-t<secs*1000){G.tick(1/30);await new Promise(r=>setTimeout(r,12))}return u(G,S)}"
def go(pg):
    till = lambda stop, secs=12: pg.evaluate(WAIT, [secs, stop])
    run = lambda secs, js='', stop='': pg.evaluate(RUN, [secs, js, stop]); S = lambda js: pg.evaluate(f'()=>{{const G=__k,S=G.S();return {js}}}')
    def start():
        pg.goto(URL); pg.wait_for_function("()=>window.__k&&__k.begin&&document.querySelector('.menu .big')", timeout=180000); pg.click('text=Carry on'); pg.wait_for_timeout(1500); run(.5); pg.wait_for_timeout(900); run(.3)
    def shop(js, keys):
        pg.evaluate(f'()=>{{const G=__k,S=G.S();{js}}}'); ok('the shop opens', till('!!G.shopping')); till('false', .5)
        for k in keys: pg.keyboard.press(k); till('false', .2)
        if S('!!G.shopping'): pg.keyboard.press('Escape')
        till('!G.cutting'); till('false', .5); ok('and closes again', S('!G.shopping&&!G.cutting&&!G.asking&&!G.shot&&!G.room'))
    start(); ok('roubles from the old save are dollars now', abs(S('S.usd') - 122000) < 60 and S('S.rub===undefined')); ok('nobody mentions a month', not S("/19\\d\\d|January|March/.test(document.querySelector('#ui').innerText)"))
    was = S('S.usd'); shop("G.mods.shop.clothes('fitting',true)", ['ArrowDown'] * 2 + ['Enter', 'ArrowRight', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter', 'ArrowRight', 'ArrowDown', 'Enter']); ok('he comes out in the crimson jacket', S('S.jacket') == 'crimson' and S('S.hat') == 'fur' and S('S.gold') == 'thin' and S('G.you.look') == 'me:crimson:fur:thin'); ok('and paid for it', abs(was - S('S.usd') - 780) < 1)
    was = S('S.usd'); shop("const p=G.city.spots.lot;G.you.x=p.x;G.you.z=p.z+2;G.mods.shop.showroom()", ['ArrowDown'] * S("import('./src/goods.js').then((m)=>Object.keys(m.CARS).indexOf('bumer'))") + ['Enter']); ok('he’s bought the Bumer', S('S.car') == 'bumer' and abs(was - S('S.usd') - 14000) < 1 and S("G.garage.all.filter(c=>c.yours).length") == 1)
    shop("const p=G.city.spots.tyres;G.you.x=p.x;G.you.z=p.z+1;const c=G.bring('bumer',p.x+4,p.z+6,p.face);G.mods.shop.workshop(c)", ['Enter', 'Enter', 'ArrowDown', 'Enter']); ok('Slava’s been at it', S("JSON.stringify([S.tune.bumer.engine,S.tune.bumer.tyres])") == '[2,1]' and S("G.garage.all.find(c=>c.yours).k.max>45"))
    for i, h in enumerate(['estate', 'centre', 'cottage']): shop(f"const h=G.city.spots[{json.dumps(dict(estate='flat', centre='rooms', cottage='cottage')[h])}];G.you.x=h.x;G.you.z=h.z;G.mods.trade.uses()[0].act()", ['Enter']); ok(f'the {h} is his', S(f"S.homes.includes('{h}')"))
    ok('and he’s harder to knock down', S('G.mods.state.cap()') == 150 and S('S.hp') == 150)
    S("(G.sleep('cottage'),0)"); till('false', 1); till('!G.cutting'); till('false', .9); ok('he wakes up at the cottage', S("S.home==='cottage'&&S.hour<8.2&&Math.hypot(G.you.x-G.city.spots.cottage.x,G.you.z-G.city.spots.cottage.z)<3")); ok('and the envelopes have come', S('S.day===1&&S.roofs.zina.due>1'))
    S("G.mods.state.save()"); start(); ok('it’s all there when he comes back', S("S.homes.length===4&&S.cars.includes('bumer')&&G.you.look==='me:crimson:fur:thin'&&S.hp===150"))
    S("(S.hp=50,S.pies=1,G.mods.player.eat(),0)"); ok('a pie helps', S('S.hp===85&&S.pies===0'))
    # up, over and down again
    pg.evaluate("()=>{const G=__k;G.empty=true;for(const n of [...G.folk])n.remove();G.you.x=-49;G.you.z=-30;G.mods.player.cam.yaw=0;G.mods.input.drop();window.__top=0}"); run(.3); y0 = S('G.you.y'); S("G.mods.input.press('space')"); run(1.2, "window.__top=Math.max(window.__top,G.you.y)"); ok('he jumps', S('window.__top') - y0 > .7 and abs(S('G.you.y') - y0) < .02 and S('!G.you.air')); S("G.mods.input.drop()")
    pg.evaluate("()=>{const G=__k;G.city.solid(-49,-20,3,.5,.6,'test');G.mods.input.press('up')}"); run(3, "if(G.you.z>-22&&!window.__j){window.__j=1;G.mods.input.press('space')}"); run(1.2); ok('and clears a bench at a run', S('G.you.z') > -18); S("G.mods.input.drop()")
    pg.evaluate("()=>{const G=__k,b=G.city.solids.at(-1);G.you.x=-49;G.you.z=-26;window.__j=0;G.mods.input.press('up')}"); run(2.5); ok('but can’t just walk through it', S('G.you.z') < -19 or abs(S('G.you.x') + 49) > 1.2); S("G.mods.input.drop()")
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': 640, 'height': 360}); c.add_init_script(f"localStorage.setItem('krysha.quality','0');if(!sessionStorage.x){{sessionStorage.x=1;localStorage.setItem('krysha.save',{json.dumps(json.dumps(OLD))})}}"); p = c.new_page()
    p.on('pageerror', lambda e: bad.append(str(e.stack or e))); p.on('console', lambda m: bad.append(m.text) if m.type == 'error' else None); go(p)
print('\n'.join(['WRONG ' + x[:500] for x in bad]) or 'No problems.'); sys.exit(bool(bad))
