"""Your lads: do they keep up, get in, keep out of the way and start nothing? Does the militsiya go home afterwards, and is your car where you'd want it?
   python tools/test-lads.py
"""
import functools, http.server, json, os, pathlib, sys, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
RUN = """async([n,js,un])=>{const G=__k,f=new Function('G','S','far',js),u=new Function('G','S','far','return '+un),far=(a,b,c,d)=>Math.hypot(a-c,b-d);let i=0;for(;i<n;i++){f(G,G.S(),far);G.tick(1/30);if(i%4==0)await new Promise(r=>setTimeout(r,0));if(u(G,G.S(),far))break}return i/30}"""
bad = []; START = dict(v=1, m=14, day=4, job=12, plot=3, hour=13, usd=6000, x=-110, z=-42, jacket='leather', muscle=5, saga=dict(photo=1, voice=1, stocktaking=1, roofer=1), crew=[dict(id='lyokha', hurt=0), dict(id='tolik', hurt=0), dict(id='sanya', hurt=0)])
def ok(name, good, note=''):
    print('ok   ' if good else 'WRONG', name, note, flush=True)
    if not good: bad.append(f'{name} {note}')
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': 640, 'height': 360}); c.add_init_script(f"localStorage.setItem('krysha.quality','0');if(!sessionStorage.did){{sessionStorage.did=1;localStorage.setItem('krysha.save',{json.dumps(json.dumps(START))})}}"); p = c.new_page(); p.set_default_timeout(300000)
    p.on('pageerror', lambda e: bad.append(str(e.stack or e))); p.on('console', lambda m: bad.append(m.text) if m.type == 'error' else None); p.goto(f'http://127.0.0.1:{srv.server_port}/?dev'); p.wait_for_selector('.menu .big', timeout=180000); p.evaluate("()=>{__k.begin(true)}"); p.wait_for_timeout(1800)
    ev = p.evaluate; run = lambda s, js='', un='false': p.evaluate(RUN, [int(30 * s), js, un]); WHERE = "(()=>{const G=__k,y=G.car||G.you;return G.folk.filter(n=>n.crew).map(n=>[n.crew,+Math.hypot(n.x-y.x,n.z-y.z).toFixed(1),!!n.inCar])})()"; put = lambda x, z, face=0: ev(f"()=>{{const y=__k.you;y.x={x};y.z={z};y.face={face};y.speed=0;__k.mods.player.cam.yaw={face}}}")
    ev("()=>{__k.raidless=true}"); run(2); L = ev(WHERE); ok('three of them turn up', len(L) == 3 and all(d < 9 for _, d, _ in L), L)
    far_ = [0]; put(-142.6, -90); run(1.5)
    for _ in range(12): run(1, "G.mods.input.press('up');G.mods.input.press('run')"); far_.append(max(d for _, d, _ in ev(WHERE)))
    ok('they keep up when you run', max(far_[3:]) < 9, max(far_)); run(1.5, 'G.mods.input.drop()'); A = ev("__k.folk.filter(n=>n.crew).map(n=>[n.x,n.z])"); run(3, 'G.you.face+=0.1;G.mods.player.cam.yaw+=0.1'); B = ev("__k.folk.filter(n=>n.crew).map(n=>[n.x,n.z])"); moved = max(((a[0] - q[0]) ** 2 + (a[1] - q[1]) ** 2) ** .5 for a, q in zip(A, B)); ok('they stand still when you turn round', moved < 0.6, round(moved, 2))
    for side in (0, 1.57, 3.14, 4.71):
        ev("()=>{if(__k.car)__k.leave(true);for(const c of [...__k.garage.all])__k.garage.remove(c)}"); put(-142.6, -10, side); run(2.5); ev(f"()=>{{const G=__k,y=G.you;G.T=G.bring('kopeyka',y.x+Math.sin({side})*3.4,y.z+Math.cos({side})*3.4,{side}+0.6)}}"); run(.6); ev("()=>{__k.takeCar(__k.T)}"); hit = 0; t = 0
        for i in range(12):
            run(.25); t += .25; hit += ev("__k.folk.filter(n=>n.crew&&!n.inCar).some(n=>{const c=__k.car,s=Math.sin(c.face),k=Math.cos(c.face),dx=n.x-c.x,dz=n.z-c.z;return Math.abs(dx*s+dz*k)<c.k.L/2-0.1&&Math.abs(dx*k-dz*s)<c.s.w-0.1})")
            if all(q for _, _, q in ev(WHERE)): break
        ok(f'they get in, from {round(side, 1)}', t <= 2.75 and not hit, f'{t} s{", through the car" if hit else ""}')
    ev("()=>{__k.leave(true)}"); run(.2); L = ev(WHERE); ok('they get out beside it', all(d < 5 and not q for _, d, q in L), L); ev("()=>{__k.takeCar(__k.T)}"); run(1, "G.mods.input.press('up')"); L = ev(WHERE); ok('nobody gets left behind if you’re in a hurry', all(q for _, _, q in L), L); run(3, "G.mods.input.drop();G.mods.input.press('down')", 'Math.abs(G.garage.speed(G.car))<0.6'); ev("()=>{__k.mods.input.drop();__k.leave(true)}")
    put(-142.6, 60); run(2); ev("()=>{const G=__k,y=G.you;G.M=[-1.5,1.5].map(i=>{const n=new G.mods.crowd.Npc('lad',y.x+i,y.z+11,{team:'them',mode:'stand',keep:true,hp:60,hit:1});n.watch=false;return n})}"); run(4); ok('they don’t start it', ev("__k.M.every(n=>!n.down&&n.hp===60)"), ev(WHERE)); ev("()=>{__k.M.forEach(n=>n.mode='fight')}"); t = run(30, 'S.hp=100', 'G.M.every(n=>n.down)'); ok('they do finish it', t < 29, f'{t:.0f} s'); run(9); L = ev(WHERE); ok('and they come back', all(d < 10 for _, d, _ in L), L)
    ev("()=>{const S=__k.S();S.crew.push({id:'shurup',hurt:0,out:true});S.crew[1].out=true;S.crew[3].out=false;__k.muster()}"); run(12); L = ev(WHERE); ok('one goes home, and another comes', sorted(q[0] for q in L) == ['lyokha', 'sanya', 'shurup'], L)
    ev("()=>{const G=__k;G.busted=G.fallen=()=>{};for(const c of [...G.garage.all])G.garage.remove(c);G.crime(4,G.you.x,G.you.z,true)}"); run(40, 'S.hp=100;S.heat=Math.max(S.heat,3);if(G.dying)G.dying=false'); n = ev("[__k.garage.all.filter(c=>c.kind==='bobik').length,__k.folk.filter(n=>n.team==='cop').length]"); ev("()=>{__k.S().heat=0}"); run(20, "S.heat=0;G.mods.player.cam.yaw+=0.02"); put(-142.6, 110); run(20, "S.heat=0;G.mods.player.cam.yaw+=0.02"); m = ev("[__k.garage.all.filter(c=>c.kind==='bobik').length,__k.folk.filter(n=>n.team==='cop').length]"); ok('the militsiya goes home', sum(m) == 0, f'{n} then {m}')
    for s in ('bar', 'garage', 'cemetery', 'works', 'platform', 'gym', 'hospital', 'market'):
        r = ev(f"(()=>{{const G=__k,q=G.city.spots['{s}'],y=G.you;if(G.car)G.leave(true);y.x=q.x;y.z=q.z;y.y=0;const c=G.mycar();return c?[Math.round(Math.hypot(c.x-y.x,c.z-y.z)),!!c.yours]:null}})()"); ok(f'your car’s outside: {s}', r and r[0] < 46, r)
    ev("()=>{__k.halls.enter('bar',{quick:true})}"); run(1); ev("()=>{for(const c of [...__k.garage.all])__k.garage.remove(c);__k.mycar()}"); r = ev("(()=>{const c=__k.garage.all.find(c=>c.yours),q=__k.city.spots.bar;return c&&Math.round(Math.hypot(c.x-q.x,c.z-q.z))})()"); ok('and outside the bar when you’re in it', r is not None and r < 46, r)
    ev("()=>{__k.halls.leave({quick:true})}"); run(1); m0 = ev("__k.look.m"); ev("()=>{__k.onward(__k.S().m+4)}"); run(20); m1 = ev("__k.look.m"); run(60); m2 = ev("__k.look.m"); ok('seasons turn a bit at a time', m0 < m1 < m0 + 4 and m2 == m0 + 4, [m0, round(m1, 1), m2])
print('\n'.join(['WRONG ' + x[:500] for x in bad]) or 'No problems.'); sys.exit(bool(bad))
