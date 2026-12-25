import sys; sys.path.insert(0,'/tmp/k/st'); from bl import *; import car, numpy as np
from PIL import Image
s=fresh(24,1100,420); sky(s,(.8,.85,.95),1.0); M={k:mat(k,vcol='Col',rough=.35) for k in ('chrome','black','gap','inside','lampS','lampR')}; M['body']=mat('b',(.30,.32,.22),rough=.25); M['glass']=mat('g',(.05,.06,.06),rough=.05); M['lampF']=mat('l',(.7,.7,.7),rough=.1); M['plate']=mat('p',(.8,.8,.8))
for k,d in car.B.done().items():
    d=car.smooth_normals(d) if k in ('body','chrome') else d; obj(k,d,M[k])
w=car.w.done()
for x in car.WX:
    for sg in (1,-1):
        for k,d in w.items(): q={**d,'pos':d['pos']*[1,sg,1]+[x,sg*.69,car.WZ],'nor':d['nor']*[1,sg,1],'tri':d['tri'] if sg>0 else d['tri'][:,::-1]}; obj(k,q,M['black'] if k=='tyre' else M['chrome'])
G=Build=None
obj('gr',dict(pos=np.array([[-9,-9,0],[9,-9,0],[9,9,0],[-9,9,0.]]),nor=np.tile([0,0,1.],(4,1)),uv=np.zeros((4,2)),col=np.ones((4,4)),tri=np.array([[0,1,2],[0,2,3]])),mat('gr',(.2,.2,.2)))
light('AREA',(4,5,5),500,size=4); out=[]
for a,b in (((5.2,3.6,1.5),(0,0,.62)),((-5.0,3.8,1.7),(0,0,.62))): camera(a,b,fov=38); out.append(render())
Image.fromarray((np.clip(np.vstack(out),0,1)**(1/2.2)*255).astype(np.uint8)).save('/tmp/k/st/carview.png')
