import sys, os, time; sys.path.insert(0, os.path.dirname(__file__)); import street as S; from bl import *; import bpy, numpy as np, cv2
QUICK = len(sys.argv) > 1 and sys.argv[1] == 'quick'; M = S.B.done(); t0 = time.time()
s = fresh(24 if QUICK else 110); s.cycles.max_bounces = 4; s.cycles.diffuse_bounces = 3; s.cycles.sample_clamp_indirect = 4; g = S.ground(M['ground']['pos'][:, 0], M['ground']['pos'][:, 1]); a = .09 + .62 * g['snow'] + .05 * g['mud']; M['ground']['col'] = np.stack([a, a, a * 1.02, np.ones_like(a)], 1); M['panel']['col'] = np.tile([.34, .32, .29, 1.], (len(M['panel']['pos']), 1))
vc = [k for k in ('conc', 'paint', 'snow', 'cloth', 'goods', 'print') if k in M]; m1 = mat('v', vcol='Col'); objs = {k: obj(k, M[k], m1, uv='lm') for k in ('ground', 'panel', *vc)}; n = 2048 if not QUICK else 1024
prox = {}
for k in vc:   # tiny triangles floating just off each point, so that nothing is measured from inside its neighbour
    d = M[k]; P, N, T = d['pos'], d['nor'], d['tri']; cen = np.zeros_like(P); cnt = np.zeros(len(P)); tc = P[T].mean(1)
    for q in range(3): np.add.at(cen, T[:, q], tc); np.add.at(cnt, T[:, q], 1)
    cen /= np.maximum(cnt, 1)[:, None]; to = cen - P; L = np.linalg.norm(to, axis=1)[:, None] + 1e-9; q = P + N * .010 + to * np.minimum(.35, .10 / L); u = np.cross(N, np.where(np.abs(N[:, 2:]) < .9, [[0, 0, 1.]], [[1., 0, 0]])); u /= np.linalg.norm(u, axis=1)[:, None] + 1e-9; v = np.cross(N, u); e = .002; pp = np.stack([q + u * e, q - u * e * .5 + v * e * .87, q - u * e * .5 - v * e * .87], 1).reshape(-1, 3); n3 = np.repeat(N, 3, 0); o = obj('p_' + k, dict(pos=pp, nor=n3, col=np.ones((len(pp), 4)), uv=np.zeros((len(pp), 2)), tri=np.arange(len(pp)).reshape(-1, 3)), m1); prox[k] = o
    for a_ in ('visible_camera', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter', 'visible_shadow'): setattr(o, a_, False)
img = bpy.data.images.new('lm', n, n, float_buffer=True, is_data=True)
for k in ('ground', 'panel'):
    m = m1.copy(); objs[k].data.materials[0] = m; i = m.node_tree.nodes.new('ShaderNodeTexImage'); i.image = img; m.node_tree.nodes.active = i
G = M['glass']; lit = G['col'][:, 0] > .5; T = G['tri']; on = lit[T[:, 0]]; warm = mat('on', (.02, .02, .02), emit=(1, 1, 1, .22)); off = mat('off', (.03, .03, .035), rough=.1)
for nm, sel, mm in (('gon', on, warm), ('goff', ~on, off)): obj(nm, {**G, 'tri': T[sel]}, mm)
bg = sky(s, (1, 1, 1), 1); nt = s.world.node_tree; geo = nt.nodes.new('ShaderNodeTexCoord'); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); mp = nt.nodes.new('ShaderNodeMapRange'); mp.inputs['From Min'].default_value = 0; mp.inputs['From Max'].default_value = 1; mp.inputs['To Min'].default_value = 3 / 7 * 1.0; mp.inputs['To Max'].default_value = 9 / 7 * 1.0; nt.links.new(geo.outputs['Generated'], sep.inputs[0]); nt.links.new(sep.outputs['Z'], mp.inputs['Value']); nt.links.new(mp.outputs[0], bg.inputs[1])
lamps = [];
for x, h, z in S.LAMPS: o = light('SPOT', (x, -z, h), 6200, size=.10); o.data.spot_size = np.radians(152); o.data.spot_blend = .55; lamps.append(o)
for x, h, z in S.LAYOUT['doors']: lamps.append(light('POINT', (x, -z - .06, h - .16), 55, size=.05))
kx, ky = S.KX, S.KY; kio = []; o = light('AREA', (kx, ky - .16, 2.26), 95, size=2.3); o.data.shape = 'RECTANGLE'; o.data.size_y = .08; kio.append(o); o = light('AREA', (kx, ky + .13, 2.21), 60, size=1.2); o.data.shape = 'RECTANGLE'; o.data.size_y = .06; o.rotation_euler = (np.radians(25), 0, 0); kio.append(o)
s.render.bake.margin = 6; s.render.bake.use_pass_direct = True; s.render.bake.use_pass_indirect = True; s.render.bake.use_pass_color = False; out = {}
def run(tag, **on_):
    bg.inputs[1].default_value = 0
    if on_.get('sky'): 
        if not bg.inputs[1].is_linked: nt.links.new(mp.outputs[0], bg.inputs[1])
    else: [nt.links.remove(l) for l in list(nt.links) if l.to_socket == bg.inputs[1]]
    for o in lamps: o.hide_render = not on_.get('lamps')
    for o in kio: o.hide_render = not on_.get('win')
    warm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .22 if on_.get('win') else 0
    bpy.ops.object.select_all(action='DESELECT'); 
    for k in ('ground', 'panel'): objs[k].select_set(True)
    bpy.context.view_layer.objects.active = objs['ground']; bpy.ops.object.bake(type='DIFFUSE', target='IMAGE_TEXTURES', use_clear=True, margin=6); a = np.empty(n * n * 4, np.float32); img.pixels.foreach_get(a); out['lm_' + tag] = a.reshape(n, n, 4)[..., 0].copy(); print(tag, 'picture', round(time.time() - t0), 's', flush=True)
    for k in vc:
        me = prox[k].data; c = me.color_attributes.get('B') or me.color_attributes.new('B', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = c; bpy.ops.object.select_all(action='DESELECT'); prox[k].select_set(True); bpy.context.view_layer.objects.active = prox[k]; bpy.ops.object.bake(type='DIFFUSE', target='VERTEX_COLORS'); a = np.empty(len(me.vertices) * 4, np.float32); me.color_attributes['B'].data.foreach_get('color', a); out[f'{k}_{tag}'] = a.reshape(-1, 3, 4)[..., 0].mean(1).copy()
    print(tag, 'points', round(time.time() - t0), 's', {k: (round(float(np.median(v)), 3), round(float(np.percentile(v, 99)), 3)) for k, v in out.items() if k.endswith(tag)}, flush=True)
run('sky', sky=1); run('lamp', lamps=1); run('win', win=1)
np.savez('/tmp/k/st/bake.npz', **out); print('done', round(time.time() - t0), 's')
