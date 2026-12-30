"""Has a bot live through the whole story in a real browser, and says what it saw.
   pip install playwright, then:  python tools/test-game.py [which choice to prefer: 0, 1 or 2]
   With TONGUE=en in front, they speak English.
   Or every favour people ask for:  python tools/test-game.py sides [choice] [from] [to]
"""
import functools, http.server, os, pathlib, sys, threading, time
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; A = sys.argv[1:]; SIDES = bool(A) and A[0] == 'sides'; A = A[1:] if SIDES else A; PREFER = int(A[0]) if A else 0; BOT = (ROOT / 'tools/bot.js').read_text(); EYE = "if(G.shot&&G.cutting&&!G.hall){const q=G.shot,b=[q.x,q.y,q.z,q.lx,q.ly,q.lz],[t,c]=G.garage.ray(...b,{pad:0}),w=G.city.ray(...b);if((c&&c!==G.car&&t<0.9)||w<0.85){const k=(G.story.running()?.id||G.mods.stage.now.job?.id||'?')+(c&&t<0.9?' a '+c.kind:' a wall');(G.eyes||={})[k]=(G.eyes[k]||0)+1}}"  # is the camera looking through something?
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
RUN = """async([n,js,un])=>{const G=__k,f=new Function('G','S','far',js),u=new Function('G','S','far','return '+un),far=(a,b,c,d)=>Math.hypot(a-c,b-d);let i=0;for(;i<n;i++){f(G,G.S(),far);G.tick(1/30);if(i%4==0)await new Promise(r=>setTimeout(r,0));if(u(G,G.S(),far))break}return i/30}"""
bad = []
# Somebody waiting indoors, or further off than the bot likes to walk: put it by the door, wait for the right time of day, and say hello
HELLO = """()=>{const G=__k;G.hello=()=>{const j=G.story.next(),S=G.S();if(!j?.saga||G.story.running()||G.cutting||G.asking||G.moving)return;if(j.hour&&!j.hour())S.hour=j.wait[0];const p=G.mods.stage.at(...j.at),h=G.city.hallAt(p.x);if(h?G.hall!==h:Math.hypot(G.you.x-p.x,G.you.z-p.z)>30||G.hall){G.moving=1;if(G.car)G.leave(true);const go=async()=>{if(G.hall)await G.halls.leave({quick:true});if(h)await G.halls.enter(h.id,{quick:true});else{G.you.x=p.x+6;G.you.z=p.z+6}};go().then(()=>{G.moving=0});return}const n=G.folk.find(n=>n.code===j.who&&n.hall===G.hall&&n.use&&n.useLabel?.startsWith('Talk to'));if(n)n.use(n)}}"""
def story(p):
    p.evaluate(HELLO); jobs = p.evaluate('__k.story.line().map(j=>[j.id,!!j.saga])'); ended = None; first = int(os.environ.get('FROM', 0))
    if first: p.evaluate("([L,n])=>{const G=__k,S=G.S();S.saga={};S.job=0;for(const [id,saga] of L.slice(0,n))if(saga)S.saga[id]=1;else S.job++;S.m=G.story.list[S.job].at;S.crew=[{id:'lyokha',hurt:0},{id:'tolik',hurt:0}]}", [jobs, first])
    for i in range(first, len(jobs)):
        id, saga = jobs[i]; n = sum(not s for _, s in jobs[:i]); won = f"S.saga['{id}']" if saga else f"S.job>{n}"
        t = p.evaluate(RUN, [30 * int(os.environ.get('SECS', 900)), f'if(!G.bot)G.bot={{t:0,log:[],last:"",stuck:0}};G.bot.choose={PREFER};if(S.usd<4000)S.usd=4000;if(!G.story.running()&&G.story.next()?.saga){{G.mods.input.drop();if((G.bot.h=(G.bot.h||0)+1)%20===0)G.hello();return}}' + BOT + EYE, f"{won}||S.flags.end||G.oops"]); at = p.evaluate(f"(()=>{{const G=__k,S=G.S();return [!!({won}),S.flags.end||'',G.oops||'']}})()"); done = at[0] or at[1]; print('ok   ' if done and not at[2] else 'WRONG', f'{i + 1} of {len(jobs)}, {id}, {t:.0f} seconds', at[1], flush=True)
        if not done or at[2]: bad.append(f'{id} never finished {at[2]}'); print('\n'.join(p.evaluate('__k.bot.log.slice(-14)'))); print(p.evaluate('(()=>{const G=__k,n=G.mods.stage.now;return JSON.stringify({mode:G.mode,cutting:G.cutting,asking:G.asking,game:!!G.game,doing:n.doing,stop:n.stop,text:n.text,slow:G.slow,waits:G.waits.length,timers:G.timers.length,time:G.time,hall:G.hall?.id,you:[G.you.x,G.you.z],mark:G.mark,fade:document.querySelector("#fade").className,hold:G.bot.pressure})})()')); break
        if at[1]: ended = at[1]; break
    if not ended: bad.append('it never ended')
    print('Ending:', ended, p.evaluate('JSON.stringify(__k.S().flags)'))
def sides(p):
    ids = p.evaluate('__k.sides.ALL.map(j=>[j.id,j.thread.code,j.thread.owner||"",j.thread.spot||null])'); lo = int(A[1]) if len(A) > 1 else 0; hi = int(A[2]) if len(A) > 2 else len(ids)
    p.evaluate("""()=>{const G=__k,S=G.S();S.job=G.story.list.length;S.m=79;S.usd=5000;S.flags.baby=S.flags.teacher=true;S.lost=['lyokha'];S.crew=[{id:'tolik',hurt:0},{id:'sanya',hurt:0}];S.jacket='leather';S.vodka=9;G.raidless=true;for(const k in {zina:1,tyres:1,flowers:1,video:1,shashlik:1})S.roofs[k]={by:'you',share:.2,mood:80,due:0}}""")
    for id, code, owner, spot in ids[lo:hi]:
        p.evaluate("""([id,owner,spot])=>{const G=__k,S=G.S(),st=G.mods.stage;const j=G.sides.ALL.find(q=>q.id===id);S.sides={};for(const q of j.thread.jobs){if(q===j)break;S.sides[q.id]=1}for(const h of G.sides.THREADS)if(h!==j.thread)for(const q of h.jobs)S.sides[q.id]=1;G.sides.clear();G.oops='';if(G.car)G.mods.player.leave(true);S.usd=5000;S.hour=12;S.vodka=9;const p=owner?st.at(owner):st.at(...spot);G.you.x=p.x+Math.sin(p.face)*13;G.you.z=p.z+Math.cos(p.face)*13;G.bot={t:0,log:[],last:'',stuck:0,first:1,began:false};G.go1=()=>{const n=G.askers.find(q=>q.code===j.thread.code)||p;G.mark={x:n.x,z:n.z}}}""", [id, owner, spot])
        t = p.evaluate(RUN, [30 * 420, f"G.bot.choose={PREFER};if(!G.story.running()&&!G.cutting)G.go1();" + BOT + EYE, f"S.sides['{id}']||G.oops||(G.bot.began&&!G.story.running()&&G.bot.gone>40)||(G.bot.began&&!G.story.running()&&(G.bot.gone=(G.bot.gone||0)+1,false))"]); r = p.evaluate(f"[!!__k.S().sides['{id}'],__k.oops||'',document.querySelector('#pager p').textContent]"); print('ok   ' if r[0] and not r[1] else 'WRONG', id, f'{t:.0f} seconds', '' if r[0] else r[2], r[1][:300], flush=True)
        if not r[0] or r[1]: bad.append(f'{id} {r[1][:200]}'); print('   ' + '\n   '.join(p.evaluate('__k.bot.log.slice(-7)')), flush=True)
        p.evaluate("()=>{const G=__k;G.story.fail();G.hud.fade(false,1)}"); p.evaluate(RUN, [45, '', 'false'])
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); c = b.new_context(viewport={'width': 640, 'height': 360}); c.add_init_script("localStorage.setItem('krysha.quality','0')"); c.add_init_script(f"localStorage.setItem('krysha.tongue','\"{os.environ.get('TONGUE', 'ru')}\"')"); p = c.new_page()
    p.on('pageerror', lambda e: bad.append(str(e.stack or e))); p.on('console', lambda m: bad.append(m.text) if m.type == 'error' else None); p.goto(f'http://127.0.0.1:{srv.server_port}/?dev'); p.wait_for_selector('text=Get off the train', timeout=120000); p.click('text=Get off the train'); time.sleep(1.5)
    (sides if SIDES else story)(p)
    eyes = p.evaluate('__k.eyes||{}')
    if eyes: print('Filmed through something, and for how many frames:', eyes)
print('\n'.join(['WRONG ' + x[:500] for x in bad]) or 'No problems.'); sys.exit(bool(bad))
