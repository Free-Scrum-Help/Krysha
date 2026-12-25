"""Reads Microsoft Rocketbox people (MIT) with Blender and hands back plain arrays."""
import bpy, glob, numpy as np, os
from mathutils import Matrix
R = os.environ.get('ROCKETBOX', '/tmp/k/rb') + '/Assets/'
C = np.array([[1,0,0,0],[0,0,1,0],[0,-1,0,0],[0,0,0,1]], float)   # Blender's z-up to the browser's y-up
def clear(): bpy.ops.wm.read_factory_settings(use_empty=True)
def ortho(m):
    a = np.array(m, float); u, _, v = np.linalg.svd(a[:3,:3]); a[:3,:3] = u @ v; return a
def avatar(path):
    """-> bones [{name,parent,world}], parts {material: dict(pos,nor,uv,bi,bw,tri)}; metres, y up, facing +z"""
    clear(); n = path.split('/')[-1]; bpy.ops.import_scene.fbx(filepath=f'{R}Avatars/{path}/Export/{n}.fbx')
    arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); mesh = max((o for o in bpy.data.objects if o.type == 'MESH'), key=lambda o: len(o.data.vertices))
    names = [b.name for b in arm.data.bones]; bones = [dict(name=b.name, parent=names.index(b.parent.name) if b.parent else -1, world=C @ ortho(arm.matrix_world @ b.matrix_local)) for b in arm.data.bones]
    me = mesh.data; me.calc_loop_triangles(); nv = len(me.vertices); co = np.empty(nv*3); me.vertices.foreach_get('co', co); W = np.array(mesh.matrix_world); co = co.reshape(-1,3) @ W[:3,:3].T + W[:3,3]
    nl = len(me.loops); lv = np.empty(nl, int); me.loops.foreach_get('vertex_index', lv); ln = np.empty(nl*3); me.corner_normals.foreach_get('vector', ln); ln = ln.reshape(-1,3) @ np.linalg.inv(W[:3,:3]); ln /= np.linalg.norm(ln, axis=1)[:,None] + 1e-9; uv = np.empty(nl*2); me.uv_layers[0].data.foreach_get('uv', uv); uv = uv.reshape(-1,2)
    gi = {g.index: names.index(g.name) if g.name in names else 0 for g in mesh.vertex_groups}; bi = np.zeros((nv,4), int); bw = np.zeros((nv,4))
    for v in me.vertices:
        g = sorted(((x.weight, gi[x.group]) for x in v.groups), reverse=True)[:4]; s = sum(w for w, _ in g) or 1
        for k, (w, b) in enumerate(g): bi[v.index,k] = b; bw[v.index,k] = w / s
    nt = len(me.loop_triangles); tl = np.empty(nt*3, int); me.loop_triangles.foreach_get('loops', tl); tm = np.empty(nt, int); me.loop_triangles.foreach_get('material_index', tm); tl = tl.reshape(-1,3); parts = {}
    P = co @ C[:3,:3].T; N = ln @ C[:3,:3].T
    for m in range(len(me.materials)):
        T = tl[tm == m]
        if not len(T): continue
        L = T.ravel(); key = np.round(np.column_stack([lv[L], uv[L]*8192, N[L]*200])).astype(np.int64); _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); S = L[first]
        parts[me.materials[m].name.split('_',1)[1]] = dict(pos=P[lv[S]], nor=N[S], uv=uv[S].copy(), bi=bi[lv[S]].copy(), bw=bw[lv[S]].copy(), tri=inv.reshape(-1,3))
    return bones, parts
def clip(name, names, parents, fps=20):
    """-> dict(q: frames x bones x 4 local turns, p: frames x 3 where the hips are, dur, speed)"""
    clear(); f = glob.glob(f'{R}Animations/*/{name}.max.fbx')[0]; bpy.ops.import_scene.fbx(filepath=f); arm = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); sc = bpy.context.scene; ex = bpy.data.objects.get('MotionExtractionHelper')
    a, b = [int(x) for x in next(ac for ac in bpy.data.actions if ac.name.startswith('Bip01|')).frame_range]; dur = (b - a) / 30; n = max(2, round(dur * fps) + 1); Q = np.zeros((n, len(names), 4)); P = np.zeros((n,3)); H = np.zeros((n,3)); have = set(arm.pose.bones.keys())
    for k in range(n):
        t = a + (b - a) * k / (n - 1); sc.frame_set(int(t), subframe=t % 1); w = {}; root = ortho(arm.matrix_world)
        for i, nm in enumerate(names):
            if nm in have: w[i] = C @ ortho(arm.matrix_world @ arm.pose.bones[nm].matrix)
            else: w[i] = None
            pr = parents[i]; m = w[i]
            if m is None: Q[k,i] = [0,0,0,0]; continue
            if pr >= 0 and w.get(pr) is not None: m = np.linalg.inv(w[pr]) @ m
            q = Matrix(m[:3,:3].tolist()).to_quaternion(); Q[k,i] = [q.x, q.y, q.z, q.w]
            if pr < 0: P[k] = w[i][:3,3]
        if ex: H[k] = (C @ np.array(ex.matrix_world))[:3,3]
    return dict(q=Q, p=P, dur=dur, head=H)
