import bpy, numpy as np
def fresh(samples=64, w=512, h=512, threads=0):
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples; s.cycles.use_denoising = True; s.cycles.max_bounces = 6; s.cycles.transparent_max_bounces = 16; s.render.resolution_x = w; s.render.resolution_y = h; s.view_settings.view_transform = 'Standard'; s.render.film_transparent = False; s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True; return s
def sky(s, col, k=1.0): n = s.world.node_tree.nodes.get('Background') or s.world.node_tree.nodes.new('ShaderNodeBackground'); n.inputs[0].default_value = (*col, 1); n.inputs[1].default_value = k; return n
def mat(name, col=(.8, .8, .8), rough=.8, emit=None, clear=0., vcol=None, image=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = .2
    if emit is not None: b.inputs['Emission Color'].default_value = (*emit[:3], 1); b.inputs['Emission Strength'].default_value = emit[3]
    if vcol: a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = vcol; t.links.new(a.outputs['Color'], b.inputs['Base Color'])
    if image: i = t.nodes.new('ShaderNodeTexImage'); i.image = image; t.links.new(i.outputs['Color'], b.inputs['Base Color'])
    if clear > 0:
        tr = t.nodes.new('ShaderNodeBsdfTransparent'); tl = t.nodes.new('ShaderNodeBsdfTranslucent'); tl.inputs[0].default_value = (*col, 1); mx = t.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .5; m2 = t.nodes.new('ShaderNodeMixShader'); m2.inputs[0].default_value = clear; t.links.new(b.outputs[0], mx.inputs[1]); t.links.new(tl.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], m2.inputs[1]); t.links.new(tr.outputs[0], m2.inputs[2]); t.links.new(m2.outputs[0], t.nodes['Material Output'].inputs[0])
    return m
def obj(name, d, m, uv='uv', smooth=True):
    me = bpy.data.meshes.new(name); T = d['tri']; me.vertices.add(len(d['pos'])); me.vertices.foreach_set('co', np.asarray(d['pos'], np.float32).ravel()); me.loops.add(len(T) * 3); me.loops.foreach_set('vertex_index', T.ravel().astype(np.int32)); me.polygons.add(len(T)); me.polygons.foreach_set('loop_start', np.arange(len(T), dtype=np.int32) * 3); me.polygons.foreach_set('use_smooth', np.ones(len(T), bool)); me.update(calc_edges=True)
    l = me.uv_layers.new(name='UV'); l.data.foreach_set('uv', np.asarray(d[uv], np.float32)[T.ravel()].ravel()); a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.asarray(d['col'], np.float32).ravel()); me.normals_split_custom_set_from_vertices(np.asarray(d['nor'], np.float32).tolist()); o = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(o); me.materials.append(m); return o
def light(kind, at, power, col=(1, 1, 1), size=.1): L = bpy.data.lights.new('l', kind); L.energy = power; L.color = col; o = bpy.data.objects.new('l', L); o.location = at; bpy.context.collection.objects.link(o); (setattr(L, 'shadow_soft_size', size) if kind != 'AREA' else setattr(L, 'size', size)); return o
def camera(at, to, fov=None, ortho=None):
    from mathutils import Vector
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); o.location = at; o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); bpy.context.scene.camera = o
    if ortho: c.type = 'ORTHO'; c.ortho_scale = ortho
    else: c.angle = np.radians(fov)
    return o
def render(path=None):
    """-> linear picture, top row first"""
    s = bpy.context.scene; s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '32'; f = path or '/tmp/k/st/_r.exr'; s.render.filepath = f; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(f, check_existing=False); w, h = im.size; a = np.empty(w * h * im.channels, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, -1)[::-1, :, :3].copy(); bpy.data.images.remove(im); return a
