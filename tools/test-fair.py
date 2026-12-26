"""Is it fair, and is anybody on the radio? Nobody hits you from where you can't see him, every blow that lands gets there, a block at the right moment works,
the presenters say something on every station, the crates break when you're hit, and a job that goes wrong starts again from the hard part.
   python tools/test-fair.py
"""
import functools, http.server, json, os, pathlib, sys, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
RUN = """async([n,js,un])=>{const G=__k,f=new Function('G','S','far',js),u=new Function('G','S','far','return '+un),far=(a,b,c,d)=>Math.hypot(a-c,b-d);let i=0;for(;i<n;i++){f(G,G.S(),far);G.tick(1/30);if(i%4==0)await new Promise(r=>setTimeout(r,0));if(u(G,G.S(),far))break}return i/30}"""
bad = []; START = dict(v=1, m=14, day=4, job=12, plot=3, hour=13, usd=6000, x=-110, z=-42, jacket='leather', muscle=5, saga=dict(photo=1, voice=1, stocktaking=1, roofer=1), crew=[])
def ok(name, good, note=''):
    print('ok   ' if good else 'WRONG', name, note, flush=True)
    if not good: bad.append(f'{name} {note}')
BOT = (ROOT / 'tools/bot.js').read_text()
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': 960, 'height': 540}); c.add_init_script(f"localStorage.setItem('krysha.quality','0');if(!sessionStorage.did){{sessionStorage.did=1;localStorage.setItem('krysha.save',{json.dumps(json.dumps(START))})}}"); p = c.new_page(); p.set_default_timeout(300000)
    p.on('pageerror', lambda e: bad.append(str(e.stack or e))); p.on('console', lambda m: bad.append(m.text) if m.type == 'error' else None); p.goto(f'http://127.0.0.1:{srv.server_port}/?dev'); p.wait_for_selector('.menu .big', timeout=180000); p.evaluate("()=>{__k.begin(true)}"); p.wait_for_timeout(1800)
    ev = p.evaluate; run = lambda s, js='', un='false': p.evaluate(RUN, [int(30 * s), js, un]); ev("()=>{__k.raidless=true}"); run(1.5)
    # ── Fights
    SET = "()=>{const G=__k,S=G.S(),N=G.mods.crowd.Npc,w=G.city.spots.waste;G.empty=true;G.lawless=true;G.you.x=w.x;G.you.z=w.z;for(const n of [...G.folk])n.remove();window.F=[%s].map((a,i)=>{const n=new N(i%%2?'lad':'rival',w.x+Math.sin(a)*4,w.z+Math.cos(a)*4,{team:'them',mode:'fight',keep:true,hit:7,hp:900,sees:40});if(i===3)n.hold('bat');return n});window.H=[];window.last=S.hp=100}"
    WATCH = "const y=G.you;for(const n of F){if(n.wind>0&&!n._w){n._w=G.time;n._seen=G.onScreen(n.x,n.z)}if(!(n.wind>0)&&n._w&&G.time-n._w>1.4)n._w=0}if(S.hp<last-.5){const n=F.filter(q=>q._w).sort((a,b)=>a._w-b._w).map(q=>[q,far(q.x,q.z,y.x,y.z)]).sort((a,b)=>a[1]-b[1])[0];H.push(n?[+n[1].toFixed(2),!!n[0]._seen,+(G.time-n[0]._w).toFixed(2)]:[9,false,0])}last=S.hp;if(S.hp<40)last=S.hp=100;"
    ev(SET % '.4,2,3.5,5.1'); run(26, WATCH); H = ev('H'); ok('they do hit you', len(H) > 8, len(H)); ok('never from out of sight', all(h[1] for h in H), sum(not h[1] for h in H)); ok('never without a wind-up', all(h[2] > .4 for h in H), min(h[2] for h in H)); ok('and never from out of reach', all(h[0] < 1.75 for h in H), max(h[0] for h in H))
    ev(SET % '0'); run(1); ev('()=>{window.N1=0;window.s0=0}'); run(14, "const I=G.mods.input,n=F[0];if(n.wind>0&&n.wind<.18)I.press('block');else if(!(n.wind>0))I.lift('block');const s=n.stun>.8;if(s&&!s0)N1++;s0=s;"); ok('a block at the right moment throws him off', ev('N1') >= 3 and ev('__k.S().hp') >= 99, [ev('N1'), ev('__k.S().hp')])
    ev("()=>{const G=__k;G.mods.input.drop();for(const n of F)n.remove();G.empty=false;G.lawless=false}"); run(1)
    # ── The radio
    SAYS = "()=>document.querySelector('#subs').classList.contains('on')?document.querySelector('#subs').textContent:''"
    ev("()=>{const G=__k,S=G.S();S.hour=13;G.station=0;G.mods.player.enter(G.bring('kopeyka',-100,-40,0))}"); run(1); names = ev("__k.mods.radio.stations().slice(1,5).map(s=>s.name)")
    for i, name in enumerate(names):
        ev(f"()=>{{const G=__k;G.station={i + 1};G.mods.radio.radio({i + 1})}}"); said = ''; t = 0
        for _ in range(16):
            run(.5); p.wait_for_timeout(120); t += .5; said = ev(SAYS)
            if name in said: break
        ok(f'{name}: somebody says something', name in said, f'{t} s: {said}'); on = ev("document.querySelector('#tune').innerText"); ok(f'{name}: and you can see what’s on', name in on and len(on) > len(name) + 3, on.replace('\n', ' / '))
    ev("()=>{const G=__k;G.S().hour=23;G.station=1;G.mods.radio.radio(1)}"); heard = set()
    for _ in range(90):
        run(1); s = ev(SAYS); s and heard.add(s)
    ok('Katya’s on at night, and keeps talking', len([s for s in heard if s.startswith('Katya')]) >= 3, len(heard)); a = ev('__k.mods.radio.playing()?.t'); ev("()=>{__k.leave(true)}"); run(5); ev("()=>{__k.takeCar(__k.garage.all.find(c=>c.yours))}"); run(3); p.wait_for_timeout(600); ok('the same song’s on when you get back in', a and a == ev('__k.mods.radio.playing()?.t'), a); ev("()=>{__k.leave(true)}")
    # ── A job that goes wrong
    ev("()=>{const G=__k,S=G.S();G.story.fail();for(const q of G.sagas.LINE)S.saga[q.id]=1;S.hour=13;S.job=G.story.list.findIndex(j=>j.id==='load');G.bot={t:0,log:[],last:'',stuck:0,choose:0}}"); run(3); ON = "/^Get the lorry/.test(G.mods.stage.now.text)&&G.car?.kind==='truck'&&!G.cutting"
    for name, how in (('the lorry’s finished', "()=>{__k.car.hp=0}"), ('you’re knocked out', "()=>{const G=__k;G.leave(true);G.S().hp=5;G.mods.crowd.hurt(G.you,50,{x:G.you.x+1,z:G.you.z,team:'them'})}"), ('you’re arrested', "()=>{__k.busted()}")):
        t = run(200, BOT, ON); run(.5); ev(how); run(2); p.wait_for_timeout(700); run(1); p.wait_for_timeout(700); run(2); ok(f'{name}, and you get another go at it', ev("__k.mods.stage.now.job?.id") == 'load' and not ev('!!__k.dying') and ev("document.querySelector('#card h2').textContent") == 'ЕЩЁ РАЗ', ev("document.querySelector('#card p').textContent"))
    run(200, BOT, ON); n = ev("__k.car.g.children.filter(g=>g.visible).length"); run(.4); ev("()=>{const c=__k.car;c.vz+=9}"); run(.5); ev("()=>{const c=__k.car;c.vx+=9}"); run(.6); ok('boxes break when you’re hit', ev("__k.car.g.children.filter(g=>g.visible).length") < n, n); run(200, BOT, 'S.job>8||G.oops'); ok('and then you finish it', ev("!__k.oops&&__k.S().job") > 0, ev("__k.oops||''"))
print('\n'.join(['WRONG ' + x[:500] for x in bad]) or 'No problems.'); sys.exit(bool(bad))
