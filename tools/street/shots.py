import sys; sys.path.insert(0,'/tmp/k/st'); from serve import *
V={'a':([-4.5,1.6,-6.4],[8,1.7,3.5],46),'b':([10.5,1.6,-1.2],[6.8,1.45,8.2],44),'c':([-2,1.65,6.2],[-14,6,-17],56),'d':([20.5,1.5,2.6],[14,1.0,-4.2],42),'e':([-30,1.7,-1],[10,2.5,-4],48),'f':([9.6,1.55,5.6],[8,1.55,8.2],38),'g':([24.2,1.2,-0.2],[18.2,.7,-3],38),'h':([0,1.6,2.4],[0,.0,-3],60),'i':([13.7,1.62,-4.5],[14.95,1.5,-5.4],34),'j':([-11,1.7,2.5],[-19,1.2,9.6],50),'k':([-7.4,1.66,-4.2],[-6.5,1.5,-5.6],36),'l':([7.6,1.5,5.4],[8.0,1.45,8.2],34),'m':([20.6,1.35,-5.3],[17.6,.9,-2.6],40)}
def go(names,dusk=0,w=1280,h=720,q=None,setup='',hide=False):
    with sync_playwright() as pw:
        b,p=page(pw,w,h); p.goto(U+'/street/index.html?dev'); t=time.time()
        while time.time()-t<120 and not p.evaluate('!!(window.__s&&window.__s.ready)') and not p.E: time.sleep(.5)
        print('ready',round(time.time()-t,1),'s',p.E[:3]); 
        if p.E and not p.evaluate('!!(window.__s&&window.__s.ready)'): b.close(); return
        p.evaluate(f"(()=>{{const G=__s;G.fixed=true;G.mode='play';document.querySelector('#title').hidden=true;G.dusk={dusk}-1e-3;G.want={dusk};for(let i=0;i<30;i++)G.tick(1/30);{setup}}})()")
        for n in names:
            f,to,fov=V[n]; t=time.time(); p.evaluate(f"(()=>{{const G=__s;G.view={{from:{f},to:{to},fov:{fov}}};G.tick(1/60);G.draw()}})()"); p.screenshot(path=f'/tmp/k/st/s_{n}{"n" if dusk else ""}.png',timeout=120000); print(n,round(time.time()-t,1),'s',p.evaluate("[__s.look.r.info.render.calls,__s.look.r.info.render.triangles]"),len(p.E))
        print('errors',p.E[:4]); b.close()
if __name__=='__main__': go(sys.argv[1],float(sys.argv[2]) if len(sys.argv)>2 else 0)
