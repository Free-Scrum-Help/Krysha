"""Krysha 2: the bot does every sort of work, every bit of trouble and all twenty favours.
   python3 tools/test-work.py [work|firm|side] [which choice] [only this id]"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bench import moscow as game
from playwright.sync_api import sync_playwright
WHAT = sys.argv[1] if len(sys.argv) > 1 else 'all'; CH = int(sys.argv[2]) if len(sys.argv) > 2 else 0; ONLY = sys.argv[3] if len(sys.argv) > 3 else ''
BOT = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bot.js')).read()
PLAY = """async([secs,bot,ch])=>{const G=__k,far=(a,b,c,d)=>Math.hypot(a-c,b-d),f=new Function('G','S','far',bot),N=G.mods.stage.now;if(!G.bot||G.bot===true)G.bot={t:0,log:[],last:'',stuck:0};G.bot.idle=1;G.bot.choose=ch;G.bot.log.length=0;let i=0,on=0,why='';for(;i<secs*30;i++){f(G,G.S(),far);G.tick(1/30);if(N.why&&N.why.trim())why=N.why;if(N.job)on=1;else if(on&&!G.cutting)break;if(!on&&i>1500)break;if(i%4==0)await new Promise(r=>setTimeout(r,0))}return [on,Math.round(i/30),!!N.job,why,G.oops||'',G.bot.log.slice(-5)]}"""
bad = []
def play(g, name, start, secs=500, want='true'):
    if ONLY and ONLY not in name: return
    ev = g.p.evaluate; ev("()=>{const G=__k,S=G.S();G.oops='';S.hp=100;S.usd=50000;S.heat=0;S.drunk=0;S.hour=13;G.shot=null;for(const n of [...G.folk])if(!n.crew&&!n.keep)n.remove();for(const c of [...G.garage.all])if(c!==G.car&&!c.yours)G.garage.remove(c)}"); u0 = ev("()=>__k.S().usd"); ev(start); r = g.p.evaluate(PLAY, [secs, BOT, CH]); good = r[0] and not r[2] and not r[3] and not r[4] and ev('()=>{const G=__k,S=G.S();return !!(' + want + ')}')
    print(('ok   ' if good else 'BAD  ') + name, f'{r[1]}s', '$%+d' % (ev("()=>__k.S().usd") - u0), '' if good else str(r[2:])[:900], flush=True)
    if not good: bad.append(name); ev("()=>{__k.story.fail()}"); g.run(3)
with sync_playwright() as pw:
    g = game(pw, q=0, w=640, h=360, job=6, usd=50000, hour=13, muscle=8, nerve=8, flags={'brought': True}, cars=['devyatka'], car='devyatka'); g.start(True); g.run(2)
    if WHAT in ('all', 'work'):
        play(g, 'route 47', "()=>{const G=__k,p=G.city.spots.belorussky;Object.assign(G.you,{x:p.x+4,z:p.z+4});G.city.push(G.you,.4);G.story.play(G.mods.work.ROUTE)}", want='S.work.routes>0')
        for i in range(4): play(g, f'race {i}', "()=>{const G=__k,p=G.city.spots.gorky;if(G.car)G.leave(true);Object.assign(G.you,{x:p.x+3,z:p.z+4});G.city.push(G.you,.4);G.S().hour=22;G.mycar();G.story.play(G.mods.work.RACE(%d))}" % i)
        for i in range(9): play(g, f'order {i}', "()=>{const G=__k,p=G.city.spots.arsen,w=G.mods.work.WANT[%d];if(G.car)G.leave(true);Object.assign(G.you,{x:p.x,z:p.z});G.story.play(G.mods.work.ORDER(w[0],w[1],1000))}" % i)
        for i in range(8): play(g, f'bout {i}', "async()=>{const G=__k;if(G.car)G.leave(true);let d=0;G.halls.enter('cellar',{quick:true}).then(()=>d=1);for(let i=0;i<60&&!d;i++){G.tick(1/30);await new Promise(r=>setTimeout(r,0))}G.S().hour=21;const b=G.folk.find(n=>n.code==='kuzmich');G.story.play(G.mods.work.BOUT(%d,100,20,true,b))}" % i, want=f'S.work.bouts>{i}')
        g.ev("()=>{const G=__k;G.halls.leave({quick:true})}"); g.run(1)
    if WHAT in ('all', 'firm'):
        for i in range(8):
            g.ev("()=>{const G=__k,S=G.S(),f=G.mods.firm.list[%d];(S.firms||={})[f.id]={till:100,up:0,bad:1,man:0}}" % i)
            for k in ('thugs', 'paper', 'thief'): play(g, f'firm {i} {k}', "()=>{const G=__k,f=G.mods.firm.list[%d];if(G.car)G.leave(true);Object.assign(G.you,{x:f.at.x+Math.sin(f.at.face)*9,z:f.at.z+Math.cos(f.at.face)*9});G.city.push(G.you,.4);G.story.play(G.mods.firm.RAID(f,'%s'))}" % (i, k))
            play(g, f'firm {i} fetch', "async()=>{const G=__k,f=G.mods.firm.list[%d];let d=0;G.halls.enter('prod',{quick:true}).then(()=>d=1);for(let i=0;i<60&&!d;i++){G.tick(1/30);await new Promise(r=>setTimeout(r,0))}G.city.spots.front=f.at;G.mods.firm.fetch(f);for(let i=0;i<40;i++){G.tick(1/30);await new Promise(r=>setTimeout(r,0))}}" % i, want='!S.firms[G.mods.firm.list[%d].id].bad' % i)
    if WHAT in ('all', 'side'):
        T = g.ev("()=>__k.sides.THREADS.map((h)=>[h.code,h.spot,h.jobs.map((j)=>j.id)])")
        for code, spot, jobs in T:
            for j in jobs: play(g, f'{code} {j}', "async()=>{const G=__k,S=G.S(),h=G.sides.THREADS.find((q)=>q.code==='%s');for(const q of h.jobs){if(q.id==='%s')break;S.sides[q.id]=1}if(G.car)G.leave(true);const p=G.mods.stage.at(...h.spot);Object.assign(G.you,{x:p.x+24,z:p.z+1});G.city.push(G.you,.4);G.warm=false;let n;for(let i=0;i<90;i++){G.warm=false;G.tick(1/30);n=G.folk.find((q)=>q.code==='%s'&&q.use);if(n)break;await new Promise(r=>setTimeout(r,0))}if(!n){G.oops='nobody there';return}Object.assign(G.you,{x:n.x+1.4,z:n.z+1});G.city.push(G.you,.4);n.use(n)}" % (code, j, code), secs=700, want=f"S.sides['{j}']")
    g.close()
print('ALL GOOD' if not bad else f'{len(bad)} BAD: ' + ', '.join(bad))
