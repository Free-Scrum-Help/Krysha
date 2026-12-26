"""Goes into every building, tries everything in it, follows up what people have heard, and lives through the other stories.
   python tools/test-inside.py [places | tips | friends | katya | all] [which choice to prefer: 0, 1 or 2]
"""
import functools, http.server, json, os, pathlib, sys, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; A = sys.argv[1:]; WHAT = A[0] if A else 'all'; PREFER = int(A[1]) if len(A) > 1 else 0; BOT = (ROOT / 'tools/bot.js').read_text(); CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
RUN = """async([n,js,un])=>{const G=__k,f=new Function('G','S','far',js),u=new Function('G','S','far','return '+un),far=(a,b,c,d)=>Math.hypot(a-c,b-d);let i=0;for(;i<n;i++){f(G,G.S(),far);/* the bot can hold its drink */G.S().drunk=Math.min(G.S().drunk,.4);G.tick(1/30);if(i%4==0)await new Promise(r=>setTimeout(r,0));if(u(G,G.S(),far))break}return i/30}"""
bad = []; say = functools.partial(print, flush=True); START = dict(v=1, m=20, day=4, job=17, plot=3, hour=12, usd=6000, x=-120, z=-12, jacket='leather', muscle=4, nerve=4)
def run(p, secs, js='', until='false'): return p.evaluate(RUN, [int(30 * secs), js, until])
SETBOT = f'if(!G.bot)G.bot={{t:0,log:[],last:"",stuck:0}};G.bot.choose={PREFER};if(S.usd<4000)S.usd=4000;'
def places(p):
    for id, door in [q for q in p.evaluate("Object.values(__k.halls.all).map(h=>[h.id,h.where])") if len(A) < 3 or q[0] in A[2:]]:
        for hour in (12, 22):
            p.evaluate("()=>{__k.S().drunk=0}"); run(p, 3); run(p, 30, '', '!G.dying&&!G.cutting')  # if that last one was one too many, wake up first
            p.evaluate("([d,h])=>{const G=__k,q=G.city.spots[d],y=G.you;G.S().hour=h;G.S().drunk=0;G.S().hp=100;G.S().saga={voice:1,roofer:1};y.x=q.x;y.z=q.z;y.y=0;G.bot=null}", [door, hour]); run(p, 0.6); label = p.evaluate("[...document.querySelectorAll('#prompt span')].map(e=>e.textContent).join()"); t = run(p, 45 if not (id in ('bank', 'store') and hour == 22) else 3, "if(!G.cutting&&Math.floor(G.time*30)%20===0)G.mods.input.press('use');else G.mods.input.lift('use');if(G.asking&&!G.shopping&&document.querySelector('#ask button'))G.answer?.(Math.max(0,[...document.querySelectorAll('#ask b')].findIndex(e=>/^Go in/.test(e.textContent))))", 'G.hall&&!G.cutting'); run(p, 0.8); got = p.evaluate("[__k.hall?.id||'',__k.hall?.folk.length||0,document.querySelector('#pager p').textContent]"); say('ok   ' if got[0] == id else 'shut ', id, f'{hour}:00', label, got[1:]);
            if got[0] != id:
                if not (id in ('bank', 'store') and hour == 22): bad.append(f'could not get into {id} at {hour}: ' + str(p.evaluate("(()=>{const G=__k;return [G.hall?.id,G.you.x,G.you.z,G.cutting,!!G.shopping,!!G.asking,G.moving]})()")))
                continue
            n = p.evaluate("""async()=>{const G=__k,S=G.S(),out=[];const L=[...G.hall.folk.filter(n=>n.use).map(n=>[n.useLabel+' '+(n.code||n.look),()=>n.use(n),n]),...G.hall.uses.map(u=>[u.label,()=>u.act(),null])];for(const [name,act,n] of L)for(const pick of [0,1,2,3]){S.usd=6000;S.hp=60;S.drunk=0;S.flags.round=-1;S.flags.won=null;S.tips={i:0,done:S.day};if(n){const f=n.face;G.you.x=n.x+Math.sin(f)*1.4;G.you.z=n.z+Math.cos(f)*1.4;G.city.push(G.you,.35)}G.bot={t:0,log:[],last:'',stuck:0};let over=false,err='';try{Promise.resolve(act()).then(()=>over=true,e=>{over=true;err=String(e.stack||e)})}catch(e){err=String(e.stack||e);over=true}let i=0;for(;i<2400&&!(over&&!G.cutting);i++){if(G.asking&&!G.shopping&&document.querySelector('#ask button'))G.answer?.(Math.min(pick,document.querySelectorAll('#ask button').length-1));const sh=document.querySelector('.shop .leave,#shop button');if(G.shopping)G.shopping.close?.();G.mods.input[i%14?'lift':'press']('use');G.tick(1/30);if(i%5==0)await new Promise(r=>setTimeout(r,0))}out.push([name,pick,err||(i>=2400?'never finished':'')]);if(i>=2400)break}return out}""")
            for name, k, err in n:
                if err: bad.append(f'{id}: {name}, choice {k}: {err[:400]}')
            say('     tried', len(n), 'things:', ', '.join(dict.fromkeys(x[0] for x in n))); run(p, 60, "if(G.asking&&!G.shopping&&document.querySelector('#ask button'))G.answer?.(document.querySelectorAll('#ask button').length-1);if(G.hall&&Math.floor(G.time*30)%30===0)G.halls.leave({quick:true})", '!G.hall&&!G.cutting&&!G.game'); run(p, 1)
            if p.evaluate("!!__k.hall"): bad.append(f'could not leave {id}')
def job(p, name, start, done, secs=900):
    p.evaluate(f"()=>{{const G=__k;G.bot={{t:0,log:[],last:'',stuck:0}};G.oops='';{start}}}"); t = run(p, secs, SETBOT + BOT, f"({done})||G.oops||(G.bot.t>4&&!G.story.running()&&!G.cutting&&!G.asking&&(G.bot.gone=(G.bot.gone||0)+1)>60)"); ok = p.evaluate(f"(()=>{{const G=__k,S=G.S();return !!({done})}})()"); oops = p.evaluate("__k.oops||''"); say('ok   ' if ok and not oops else 'WRONG', name, f'{t:.0f} s', p.evaluate("'$'+Math.round(__k.S().usd)"))
    if not ok or oops: bad.append(f'{name} never finished {oops[:500]}'); say('   ' + '\n   '.join(p.evaluate('__k.bot.log.slice(-12)'))); say('  ', p.evaluate("(()=>{const G=__k,n=G.mods.stage.now;return JSON.stringify({cutting:G.cutting,asking:G.asking,game:!!G.game,doing:n.doing,text:n.text,hall:G.hall?.id,you:[G.you.x,G.you.z],mark:G.mark,page:document.querySelector('#pager p').textContent})})()"))
    p.evaluate("()=>{__k.story.fail()}"); run(p, 2)
def tips(p):
    for i, t in enumerate(p.evaluate("__k.mods.tips.ALL.map(t=>t.sub)")): p.evaluate("()=>{const G=__k,q=G.city.spots.bar;if(G.car)G.leave(true);G.you.x=q.x;G.you.z=q.z;G.you.y=0;G.S().hour=20;G.S().vodka=0}"); run(p, 0.5); job(p, t, f"G.S().tips={{i:{i},done:-1}};G.mods.tips.begin(G.mods.tips.ALL[{i}])", f"S.tips.i==={i + 1}")
def saga(p, which):
    ids = p.evaluate(f"__k.sagas.SAGAS[{which}].jobs.map(j=>[j.id,j.at[0]])"); p.evaluate(f"()=>{{const S=__k.S();S.saga={{}};S.flags.katya=null}}")
    for id, at in ids if len(A) < 3 else [q for q in ids if q[0] in A[2:]]:
        p.evaluate("""([id,w])=>{const G=__k,S=G.S(),h=G.sagas.SAGAS[w],j=h.jobs.find(q=>q.id===id);S.saga={};for(const q of G.sagas.LINE){if(q===j)break;S.saga[q.id]=1}S.job=G.story.index(j.before);S.flags.turn=false;if(G.car)G.leave(true);S.vodka=0;S.usd=9000;for(const t of [12,18.5,22])if(!j.hour||(S.hour=t,j.hour())){if(!j.hour)S.hour=12;break}const q=G.halls.doorOf(G.mods.stage.at(...j.at));G.you.x=q.x;G.you.z=q.z;G.you.y=0;G.goto=()=>{const p=G.mods.stage.at(...j.at),h=G.city.hallAt(p.x);if(h&&G.hall!==h){if(!G.moving){G.moving=1;G.halls.enter(h.id,{quick:true}).then(()=>G.moving=0)}return}const n=G.folk.find(n=>n.useLabel?.startsWith('Talk to')&&n.code===j.who&&n.hall===G.hall&&n.use);if(n&&!G.story.running()&&!G.cutting)n.use(n)}}""", [id, which]); run(p, 0.5)
        p.evaluate("()=>{const G=__k;G.bot={t:0,log:[],last:'',stuck:0};G.oops=''}"); t = run(p, 1200, SETBOT + "if(!G.story.running()){G.bot.t+=1/30;G.mods.input.drop();if(!S.saga['%s']&&(G.bot.k=(G.bot.k||0)+1)%%20===0)G.goto();return}G.bot.on=1;" % id + BOT, f"S.saga['{id}']||G.oops||(G.bot.on&&!G.story.running()&&!G.cutting&&(G.bot.gone=(G.bot.gone||0)+1)>90)||G.bot.t>40&&!G.bot.on")
        r = p.evaluate(f"[!!__k.S().saga['{id}'],__k.oops||'',Math.round(__k.S().usd)]"); say('ok   ' if r[0] and not r[1] else 'WRONG', id, f'{t:.0f} s', f'${r[2]}')
        if not r[0] or r[1]: bad.append(f'{id} never finished {r[1][:600]}'); say('   ' + '\n   '.join(p.evaluate('__k.bot.log.slice(-14)'))); say('  ', p.evaluate("(()=>{const G=__k,n=G.mods.stage.now;return JSON.stringify({cutting:G.cutting,asking:G.asking,game:!!G.game,doing:n.doing,text:n.text,hall:G.hall?.id,you:[G.you.x,G.you.z],mark:G.mark,page:document.querySelector('#pager p').textContent})})()")); p.evaluate(f"()=>{{__k.S().saga['{id}']=1}}")
        elif os.environ.get('LOG'): say('   ' + '\n   '.join(p.evaluate('__k.bot.log')))
        p.evaluate("()=>{__k.story.fail()}"); run(p, 3)
    say('flags', p.evaluate("JSON.stringify(__k.S().flags)"))
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': 640, 'height': 360}); c.add_init_script(f"localStorage.setItem('krysha.quality','0');if(!sessionStorage.did){{sessionStorage.did=1;localStorage.setItem('krysha.save',{json.dumps(json.dumps(START))})}}"); p = c.new_page(); p.set_default_timeout(900000)
    p.on('pageerror', lambda e: bad.append(str(e.stack or e))); p.on('console', lambda m: bad.append(m.text) if m.type == 'error' else None); p.goto(f'http://127.0.0.1:{srv.server_port}/?dev'); p.wait_for_selector('.menu .big', timeout=180000); p.evaluate("()=>{__k.begin(true)}"); p.wait_for_timeout(1800); run(p, 0.5)
    if WHAT in ('places', 'all'): places(p)
    if WHAT in ('tips', 'all'): tips(p)
    if WHAT in ('friends', 'all'): saga(p, 0)
    if WHAT in ('katya', 'all'): saga(p, 1)
print('\n'.join(['WRONG ' + x[:700] for x in bad]) or 'No problems.'); sys.exit(bool(bad))
