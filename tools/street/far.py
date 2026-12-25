"""Our own block photographed flat-on, to stand in for the ones in the distance"""
import sys, os; sys.path.insert(0, os.path.dirname(__file__)); import street as S; from bl import *; from PIL import Image
OUT = '/home/claude/krysha/street/data'; M = S.B.done(); W, H = 1536, 309
def img(f): i = Image.open(f'{OUT}/{f}.webp').convert('RGB'); i.save(f'/tmp/k/st/{f}.png'); return bpy.data.images.load(f'/tmp/k/st/{f}.png')
def shot(night):
    s = fresh(40 if not night else 16, W, H); s.cycles.max_bounces = 3; sky(s, (1, 1, 1), 1.0 if not night else 0); v = mat('v', vcol='Col'); blk = mat('b', (0, 0, 0)); T = M['glass']['tri']; lit = M['glass']['col'][:, 0][T[:, 0]] > .5
    for k in ('conc', 'paint', 'snow', 'cloth'): obj(k, M[k], blk if night else v)
    obj('panel', M['panel'], blk if night else mat('p', image=img('front-c')))
    if night:
        m = mat('n', (0, 0, 0)); t = m.node_tree; i = t.nodes.new('ShaderNodeTexImage'); i.image = img('rooms-night'); b = t.nodes['Principled BSDF']; t.links.new(i.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1; obj('g', {**M['glass'], 'tri': T[lit]}, m); obj('g2', {**M['glass'], 'tri': T[~lit]}, blk)
    else: obj('g', M['glass'], mat('d', image=img('rooms-day'), rough=.3))
    camera(((S.HX0 + S.HX1) / 2, -60, .8 + 6.75), ((S.HX0 + S.HX1) / 2, 0, .8 + 6.75), ortho=67.2); return render()
for n, f in ((0, 'far-c'), (1, 'far-l')): a = shot(n); print(f, a.shape, a.mean(), a.max()); Image.fromarray((np.clip(a, 0, 1) ** (1/2.2) * 255 + .5).astype(np.uint8)).save(f'{OUT}/{f}.webp', quality=80, method=6)
