"""Krysha 2: the yard behind Kostya's place. Walks on to the pitch, bets with the goalkeeper and takes the shots, with real keys and then with a thumb.
   python3 tools/test-yard.py [pictures folder]"""
import sys, os, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bench import moscow as game
from playwright.sync_api import sync_playwright
PICS = sys.argv[1] if len(sys.argv) > 1 else ''; bad = []
def ok(name, good, more=''): print(('ok   ' if good else 'BAD  ') + name, more, flush=True); good or bad.append(name)
def pic(g, n):
    if PICS: g.shot(f'{PICS}/yard-{n}.png')
def shown(g): return g.p.evaluate("document.querySelector('#ui').innerText")
def to_goal(g, stake):   # talk to him and choose how much
    for i in range(80):
        if g.ev('()=>!!__k.game'): return True
        g.p.keyboard.press(str(stake + 1) if 'For fun' in shown(g) else 'e'); g.run(.35)
def five(g, aim, secs=.95):
    while g.ev('()=>!!__k.game') or g.ev('()=>__k.cutting'):
        for _ in range(30):
            if g.ev('()=>!!__k.game'): break
            g.run(.1)
            if not g.ev('()=>__k.cutting'): return
        g.run(.45); aim(g, secs)
        for _ in range(40):
            if not g.ev('()=>!!__k.game'): break
            g.run(.2)
        g.run(.05)
def keys(g, secs):
    k = 'da'[len(bad) % 2 if False else keys.n % 2]; keys.n += 1; p = g.p; p.keyboard.down(k); g.run(.68); p.keyboard.up(k); g.run(.1); p.keyboard.down('e'); g.run(secs); p.keyboard.up('e')
    if keys.n == 1: g.run(.55); pic(g, 'shot')
keys.n = 0
def thumb(g, secs):   # one finger: put it down, slide, and let go
    q = g.q; q.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': 420, 'y': 250}]}); g.p.wait_for_timeout(40); g.run(.1); s = 1 if thumb.n % 2 else -1; thumb.n += 1
    for i in range(1, 9): q.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': 420 + s * i * 20, 'y': 250 + i * 2}]}); g.p.wait_for_timeout(16); g.run(.05)
    g.run(secs - .5); 
    if thumb.n == 1: pic(g, 'thumb')
    q.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); g.p.wait_for_timeout(60)
thumb.n = 0
PUT = "(x,z)=>{const G=__k;Object.assign(G.you,{x:201+x,z:345+z,y:.14,face:Math.PI});G.S().hp=100}"
with sync_playwright() as pw:
    g = game(pw, q=0, hour=13, usd=500, flags={'brought': True}); g.start(True); g.run(.5); g.ev(f"()=>({PUT})(1,-2)"); g.run(1.2)
    ok('he’s there in the daytime', g.ev("()=>__k.folk.some(n=>n.code==='keeper')")); ok('the prompt', 'Five shots at the goalkeeper' in shown(g)); ok('it’s on the map', g.ev("()=>__k.extra().some(q=>q.id==='yard')"))
    ok('he talks, and takes a bet', to_goal(g, 1)); ok('he’s got your $20', g.ev('()=>__k.S().usd') == 480); five(g, keys); g.run(.6)
    r = g.ev("()=>[__k.S().told.ywins||0,__k.S().told.ylost||0,__k.S().usd,__k.cutting,!!__k.shot,!!__k.game]"); ok('it’s settled', (r[0] == 1 and r[2] == 520) or (r[1] == 1 and r[2] == 480), str(r)); ok('you’re back in charge', r[3:] == [False, False, False])
    x0 = g.ev('()=>__k.you.x'); g.p.keyboard.down('d'); g.run(1); g.p.keyboard.up('d'); ok('and you can walk', abs(g.ev('()=>__k.you.x') - x0) > 1); pic(g, 'after')
    # Every stake, with the odds he gives: the aim's in the corner, and it's the same every time
    g.ev("()=>{__k.S().usd=2000;__k.S().yard=null}")
    for c in (0, 2, 3): g.ev(f"()=>({PUT})(1,-2)"); g.run(.6); u = g.ev('()=>__k.S().usd'); to_goal(g, c); five(g, keys); g.run(.5); ok(f'stake {c}', g.ev('()=>__k.S().usd') - u in ({0: (0,), 2: (100, -100), 3: (300, -300)}[c]), '$%+d' % (g.ev('()=>__k.S().usd') - u))
    g.ev("()=>{__k.S().yard={day:__k.S().day,won:650}}"); g.ev(f"()=>({PUT})(1,-2)"); g.run(.6)
    for _ in range(30):
        if 'For fun' in shown(g): break
        g.p.keyboard.press('e'); g.run(.3)
    ok('he runs out of money', 'turned his pockets out' in shown(g)); g.p.keyboard.press('Escape'); g.run(.3); g.p.keyboard.press('5'); g.run(.4)
    # The walls are walls, the way in's a way in, and the wall doesn't run away with anybody
    for name, a, b, want in [('boards', (0, 0), 'd', False), ('the way in', (4, 3.8), 'd', True)]:
        g.ev(f"()=>{{({PUT})({a[0]},{a[1]});__k.mods.player.cam.yaw=Math.PI}}"); g.run(.2); g.p.keyboard.down(b); g.run(4); g.p.keyboard.up(b); x = g.ev('()=>__k.you.x-201'); ok(name, (x > 7) == want, f'{x:.1f}')
    g.ev(f"()=>{{__k.S().hour=22.5;({PUT})(40,0)}}"); g.run(2); g.ev(f"()=>({PUT})(1,20)"); g.run(1); ok('he goes home at night', not g.ev("()=>__k.folk.some(n=>n.code==='keeper')")); err = g.E[:]; g.close()
    g = game(pw, q=0, w=844, h=390, hour=13, usd=500, flags={'brought': True}, has_touch=True, is_mobile=True); g.q = g.c.new_cdp_session(g.p); g.start(True); g.run(.5); g.ev(f"()=>({PUT})(1,-2)"); g.run(1.2); ok('on a phone', to_goal(g, 1)); five(g, thumb, 1.0); g.run(.6); r = g.ev("()=>[__k.S().told.ywins||0,__k.S().told.ylost||0,__k.S().usd,!!__k.game]"); ok('settled with a thumb', r[0] + r[1] == 1 and not r[3], str(r)); err += g.E; g.close()
    ok('no errors', not err, str(err[:3]))
print('ALL GOOD' if not bad else f'{len(bad)} BAD: ' + ', '.join(bad))
