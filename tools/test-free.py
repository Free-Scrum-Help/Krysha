"""Krysha 2 between missions: nothing starts by itself, every sort of door opens, and everybody behind a counter does what they say.
   python3 tools/test-free.py"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bench import moscow as game
from playwright.sync_api import sync_playwright
JS = """
window.T = {
  async run(p, most = 900) { const G = __k; let d = false, e = null, v; p.then((q) => { d = true; v = q; }, (x) => { d = true; e = x; }); for (let i = 0; i < most && !d; i++) { G.tick(1 / 30); if (G.asking && G.answer && T.pick) { const f = T.pick; f(); } if (i % 2 == 0) await new Promise((r) => setTimeout(r, 0)); } if (e) throw e; return d ? v ?? true : 'STUCK'; },
  async tick(n) { for (let i = 0; i < n; i++) { __k.tick(1 / 30); if (i % 4 == 0) await new Promise((r) => setTimeout(r, 0)); } },
  prompt() { return __k.mods.life.uses(false).map((u) => u.label); },
  asks() { return [...document.querySelectorAll('#ask button')].map((b) => [b.querySelector('b').textContent, b.disabled]); },
};
"""
bad = []
def ok(c, t):
    print(('ok   ' if c else 'BAD  ') + t, flush=True)
    if not c: bad.append(t)
with sync_playwright() as pw:
    g = game(pw, q=0, w=960, h=600, job=3, usd=90000, hour=13); g.ev('()=>{' + JS + '}'); g.start(carry=True); ev = g.p.evaluate; ev('()=>{__k.bot=true}')
    # 1. the next mission waits
    r = ev("""async()=>{const G=__k,f=G.story.flag();G.you.x=f.x+30;G.you.z=f.z;await T.tick(30);G.you.x=f.x;G.you.z=f.z;await T.tick(90);return [G.story.running(),T.prompt()[0],G.mark,f.name]}"""); ok(not r[0] and 'Start' in (r[1] or '') and not r[2], f'standing on the flag starts nothing, and offers to: {r}')
    r = ev("""async()=>{const G=__k,f=G.story.flag();G.you.x=f.x+60;G.city.push(G.you,.4);await T.tick(5);G.story.pickNext();await T.tick(20);const a=[G.story.chosen(),!!G.mark,!!G.way];G.story.pickNext();await T.tick(20);return [...a,G.story.chosen(),!!G.mark]}"""); ok(r == [True, True, True, False, False], f'choose it and there is a line to it, choose it again and there is not: {r}')
    r = ev("""async()=>{const G=__k;const h=document.querySelector('#job');G.story.pickNext(false);G.pause('map');await T.tick(2);const b=document.querySelector('#nextup');const t=b&&b.textContent;b&&b.click();const c=G.story.chosen();const tabs=[...document.querySelectorAll('.pause nav button')].map(b=>b.dataset.tab);const out=[];for(const id of tabs){G.menuGo(id);out.push(id+':'+document.querySelector('.pause main').textContent.length)}G.resume();G.story.pickNext(false);return [t,c,out]}"""); ok(r[1], f'the map has it at the top: {r}')
    # 2. a door of every sort
    only = os.environ.get('ROOMS', '')
    signs = {} if only else ev("()=>{const G=__k,R=G.mods.life.ROOM,s={};for(const f of G.city.fronts)if(R[f.sign])s[f.sign]=(s[f.sign]||0)+1;return s}"); print(signs, sum(signs.values()))
    ROOMS = ev("()=>Object.keys(__k.halls.all)"); seen = set()
    for s in signs:
        r = ev("""async(s)=>{const G=__k,S=G.S(),f=G.city.fronts.find((q)=>q.sign===s&&!q.id)||G.city.fronts.find((q)=>q.sign===s);S.hour=13;S.heat=0;G.you.x=f.x;G.you.z=f.z;G.warm=false;await T.tick(8);const L=G.mods.life.uses(false),u=L.find((q)=>/^(Go|Try)/.test(q.label));if(!u)return ['no door',L.map(q=>q.label),s];const a=await T.run(u.act());await T.tick(6);const h=G.halls.here();if(!h)return ['not in',a,s];const out=h.id;const w=await T.run(G.halls.leave());await T.tick(4);const d=Math.hypot(G.you.x-f.x,G.you.z-f.z);return [out,w,Math.round(d*10)/10,!!G.halls.here()]}""", s)
        seen.add(r[0]); ok(r[0] in ROOMS and r[1] is True and r[2] < 2 and not r[3], f'{s}: {r}')
    # 3. everything in every room, every answer
    for room in only.split(',') if only else [q for q in ROOMS if q != 'studio']:
        for hour in ([13, 22] if room in ('bar', 'casino', 'cellar', 'home') else [13]):
            r = ev("""async([id,hour])=>{const G=__k,S=G.S(),out=[];S.hour=hour;const f=G.city.fronts.find((q)=>G.mods.life.ROOM[q.sign]===id);G.city.spots.front=f?{x:f.x,z:f.z,face:f.face}:G.city.spots.home;G.front=f||null;if(id==='metro'){G.front=G.city.metro[2];G.city.spots.front={...G.front}}
              const inn=async()=>{if(G.halls.here()?.id!==id){if(G.halls.here())await T.run(G.halls.leave({quick:true}));await T.run(G.halls.enter(id,{quick:true}));await T.tick(3)}};await inn();const h=G.halls.here();const things=()=>[...h.uses.map((u,i)=>['use',i,typeof u.label==='function'?u.label():u.label,h.spots[u.at]]),...G.folk.filter((n)=>n.use&&n.hall===h).map((n,i)=>['npc',i,n.useLabel,n])];const n=things().length;
              for(let i=0;i<n;i++){let opts=1;for(let k=0;k<opts&&k<9;k++){await inn();S.usd=90000;S.hp=60;S.hour=hour;S.drunk=0;S.heat=0;S.trained=-1;const t=things()[i];if(!t){out.push('gone '+i+' '+k+' '+(G.halls.here()?.id)+' '+h.uses.length+' '+G.cutting+' '+Math.round(G.you.x));break}const p=t[3],y=G.you;y.x=p.x;y.z=p.z+(t[0]==='npc'?1.6:0);G.city.push(y,.36);const act=t[0]==='npc'?G.folk.filter((n)=>n.use&&n.hall===h)[t[1]]:h.uses[t[1]];let first=true;T.pick=()=>{const A=T.asks();if(first){opts=A.length;first=false;const j=Math.min(k,A.length-1);G.answer(A[j][1]?A.length-1:j)}else{const j=A.findIndex((a)=>!a[1]);G.answer(j)}};let off;if(G.shopping===undefined)G.shopping=null;const iv=setInterval(()=>{if(G.shopping)G.shopping.close()},30);let r;try{r=await T.run(Promise.resolve(t[0]==='npc'?act.use(act):act.act()),2600)}catch(e){r='ERR '+(e.stack||e).slice(0,300)}clearInterval(iv);T.pick=null;await T.tick(4);if(G.story.running()){G.story.fail();await T.tick(30)}if(r==='STUCK'||String(r).startsWith('ERR'))out.push(t[2]+' #'+k+' '+r)}}
              if(G.halls.here())await T.run(G.halls.leave({quick:true}));await T.tick(4);return [n,out,G.oops||'']}""", [room, hour])
            ok(not r[1] and not r[2] and r[0] > 0, f'{room} at {hour}: {r[0]} things to do {r[1]} {r[2]}'); ev('()=>{__k.oops=""}')
    ok(not [e for e in g.E if 'accounts.google' not in e], f'errors: {g.E[:5]}'); g.close()
print('ALL GOOD' if not bad else f'{len(bad)} BAD: ' + '; '.join(bad)[:1500])
