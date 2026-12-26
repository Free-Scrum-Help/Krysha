"""Does the pistol hit what the dot's on, and nothing else?
   python tools/test-aim.py
"""
import functools, http.server, json, os, pathlib, sys, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
RUN = """async([n,js,un])=>{const G=__k,f=new Function('G','S','far',js),u=new Function('G','S','far','return '+un),far=(a,b,c,d)=>Math.hypot(a-c,b-d);let i=0;for(;i<n;i++){f(G,G.S(),far);G.tick(1/30);if(i%4==0)await new Promise(r=>setTimeout(r,0));if(u(G,G.S(),far))break}return i/30}"""
bad = []; START = dict(v=1, m=14, day=4, job=12, plot=3, hour=13, usd=6000, x=-110, z=-42, jacket='leather', muscle=5, gun=1, ammo=400, weapon='gun', saga=dict(photo=1, voice=1, stocktaking=1, roofer=1), crew=[])
def ok(name, good, note=''):
    print('ok   ' if good else 'WRONG', name, note, flush=True)
    if not good: bad.append(f'{name} {note}')
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': 960, 'height': 540}); c.add_init_script(f"localStorage.setItem('krysha.quality','0');if(!sessionStorage.did){{sessionStorage.did=1;localStorage.setItem('krysha.save',{json.dumps(json.dumps(START))})}}"); p = c.new_page(); p.set_default_timeout(300000)
    p.on('pageerror', lambda e: bad.append(str(e.stack or e))); p.on('console', lambda m: bad.append(m.text) if m.type == 'error' else None); p.goto(f'http://127.0.0.1:{srv.server_port}/?dev'); p.wait_for_selector('.menu .big', timeout=180000); p.evaluate("()=>{__k.begin(true)}"); p.wait_for_timeout(1800)
    ev = p.evaluate; run = lambda s, js='', un='false': p.evaluate(RUN, [int(30 * s), js, un]); ev("()=>{__k.raidless=true}"); run(1.5)
    # ── Somebody to shoot at, on the wasteland, and nobody else about. AIM turns the camera until the middle of the screen is on a given spot
    ev("""()=>{const G=__k,w=G.city.spots.waste,P=G.mods.player.cam;G.empty=true;G.lawless=true;Object.assign(G.you,{x:w.x,z:w.z});for(const n of [...G.folk])n.remove();for(const c of [...G.garage.all])if(Math.hypot(c.x-w.x,c.z-w.z)<60)G.garage.remove(c);
      window.W=w;window.man=(dx,dz,o={})=>new G.mods.crowd.Npc('rival',w.x+dx,w.z+dz,{team:'them',mode:'stand',keep:true,hp:60,watch:false,...o});window.clean=()=>{for(const n of [...G.folk])n.remove();G.S().ammo=400;G.S().hp=100;G.S().heat=0;G.S().weapon='gun';G.arm();G.mods.input.drop();Object.assign(G.you,{x:w.x,z:w.z,speed:0})};
      window.aimAt=(x,y,z)=>{for(let i=0;i<4;i++){P.yaw=Math.atan2(x-P.x,z-P.z);P.pitch=Math.atan2(P.y-y,Math.hypot(x-P.x,z-P.z));G.mods.player.camera(1/30)}}}""")
    dot = lambda: ev("()=>{const e=document.querySelector('#dot'),d=__k.dot;return {cls:e?.className||'',on:!!d,foe:!!d?.foe,shut:!!d?.shut,x:e&&new DOMMatrix(getComputedStyle(e).transform).e,y:e&&new DOMMatrix(getComputedStyle(e).transform).f}}")
    ev("()=>{clean();__k.S().weapon='fists';__k.arm()}"); run(.4); ok('no dot with your fists', not dot()['on'] and 'on' not in dot()['cls']); ev("()=>clean()"); run(.4); d = dot(); ok('a dot with the pistol out', 'on' in d['cls'].split(), d); ok('in the middle of the screen', abs(d['x'] - 480) < 1 and abs(d['y'] - 270) < 1, [d['x'], d['y']])
    ev("()=>{window.A=man(0,12)}"); run(.4, "aimAt(A.x,A.y+1.2,A.z)"); ok('it goes red on somebody you can hit', dot()['foe']); run(.3, "aimAt(A.x+2.4,A.y+1.2,A.z)"); ok('and not when you point beside him', not dot()['foe']); ev("()=>{window.h0=A.hp}"); run(2, "aimAt(A.x+2.4,A.y+1.2,A.z);G.mods.input.press('hit')"); ok('a bullet beside him misses', ev('A.hp===h0'), ev('A.hp'))
    for far_, tries in ((5, 20), (12, 20), (22, 20)):
        ev(f"()=>{{clean();window.A=man(0,{far_},{{hp:9000}});window.a0=__k.S().ammo;__k.S().drunk=0;__k.S().nerve=0}}"); run(.6, "G.mods.input.press('block');aimAt(A.x,A.y+1.2,A.z)"); run(8, "G.mods.input.press('block');A.x=W.x;A.z=W.z+%d;aimAt(A.x,A.y+1.2,A.z);G.mods.input.press('hit')" % far_, f'a0-S.ammo>={tries}'); n, hp = ev("[a0-__k.S().ammo,9000-A.hp]"); ok(f'aimed at a man {far_} metres off, red means a hit', n >= tries - 1 and hp >= 34 * n * .95, f'{n} shots, {round(hp / 34)} hits')
    # two men: the one under the dot gets it, even with somebody nearer
    ev("()=>{clean();window.A=man(-1.6,6);window.B=man(1.5,14)}"); run(.5, "G.mods.input.press('block');aimAt(B.x,B.y+1.2,B.z)"); run(1.2, "G.mods.input.press('block');aimAt(B.x,B.y+1.2,B.z);G.mods.input.press('hit')", 'B.down'); ok('it’s the one you point at who’s hit, not the nearest', ev('B.hp<60&&A.hp===60'), ev('[A.hp,B.hp]')); ok('and there’s a mark when you do', 'hit' in dot()['cls'] or ev('B.down'), dot()['cls'])
    # passers-by: never by accident
    ev("()=>{clean();window.C=man(.9,7,{team:'civ',keep:false,hp:38});window.A=man(-2,13)}"); run(1.6, "C.mode='stand';aimAt(A.x,A.y+1.2,A.z);G.mods.input.press('hit')", 'A.down'); ok('nobody else gets hurt', ev('C.hp===38'), ev('C.hp'))
    # a wall between you, and a car
    ev("()=>{clean();const h=__k.city.solids.filter(s=>s.h>6&&s.x1-s.x0>20).sort((a,b)=>Math.hypot(a.x0-W.x,a.z0-W.z)-Math.hypot(b.x0-W.x,b.z0-W.z))[0],y=__k.you;y.x=(h.x0+h.x1)/2;y.z=h.z1+7;window.A=man(0,0);A.x=y.x;A.z=h.z0-4}"); run(.6, "aimAt(A.x,A.y+1.2,A.z)"); ok('it isn’t red through a wall', not dot()['foe'], dot()['cls']); run(1.5, "aimAt(A.x,A.y+1.2,A.z);G.mods.input.press('hit')"); ok('and you can’t shoot through one', ev('A.hp===60'))
    ev("()=>{clean();window.c1=__k.bring('volga',W.x,W.z+8,Math.PI/2);window.q0=c1.hp}"); run(.6, "aimAt(c1.x,.7,c1.z)"); run(2, "aimAt(c1.x,.7,c1.z);G.mods.input.press('hit')"); ok('you can put holes in a car', ev('c1.hp<q0'), ev('[q0,c1.hp]')); ev("()=>{G=__k;G.mods.input.drop();window.A=man(0,12)}".replace('G=__k;G.','__k.')); run(.4, "aimAt(A.x,A.y+.1,A.z)"); low = dot()['foe']; run(.4, "aimAt(A.x,A.y+1.6,A.z)"); ok('and shoot somebody over it, but not through the door', dot()['foe'] and not low, [low, dot()['foe']]); ev("()=>{__k.garage.remove(c1)}")
    # from the hip in a real fight, with the camera where it usually sits
    ev("()=>{clean();window.F=[0,1,2].map(i=>man(-3+i*3,10,{mode:'fight',hp:46,hit:7,sees:40}))}"); t = run(25, "const n=F.filter(q=>!q.down).sort((a,b)=>far(a.x,a.z,G.you.x,G.you.z)-far(b.x,b.z,G.you.x,G.you.z))[0],P=G.mods.player.cam;if(n){P.yaw=Math.atan2(n.x-P.x,n.z-P.z);P.pitch=.16;G.mods.input.press('hit')}S.hp=Math.max(S.hp,40)", 'F.every(q=>q.down)'); ok('three of them, from the hip', t < 14, f'{t:.1f} s')
    # and drunk, you're worse at it
    ev("()=>{clean();window.A=man(0,12,{hp:9000});window.a0=400}"); run(9, "S.drunk=.8;A.x=W.x;A.z=W.z+12;aimAt(A.x,A.y+1.2,A.z);G.mods.input.press('hit')", 'a0-S.ammo>=20'); n, hp = ev('[a0-__k.S().ammo,9000-A.hp]'); ok('drunk, you miss a good few', hp / 34 < n * .85, f'{n} shots, {round(hp / 34)} hits'); ev('()=>{__k.S().drunk=0}')
    # thumbs
    ev("()=>{clean();window.A=man(3,9);__k.mods.player.cam.pitch=.16;__k.mods.player.cam.yaw=0;dispatchEvent(new Event('touchstart'))}"); run(.5, "G.mods.player.cam.yaw=0"); d = dot(); ok('on a phone the dot goes to whoever you’ll hit', d['foe'] and abs(d['x'] - 480) > 20, d); run(2, "G.mods.input.press('hit')", 'A.down'); ok('and you hit him', ev('A.hp<60'), ev('A.hp'))
    ev("()=>{const G=__k;clean();G.mods.player.enter(G.bring('kopeyka',W.x+3,W.z,0))}"); run(.5); ok('no dot in a car', not dot()['on'] and 'on' not in dot()['cls'].split()); ev("()=>{__k.leave(true)}")
print('\n'.join(['WRONG ' + x[:500] for x in bad]) or 'No problems.'); sys.exit(bool(bad))
