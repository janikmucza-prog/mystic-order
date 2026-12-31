# Bausteine der Modelle: Stoffe, Rohre, Klumpen und Kästen mit unregelmäßiger Oberfläche.
import math
import random

import bpy
from mathutils import Vector, noise

STOFFE = 'entwuerfe/stoffe/'
TEXTUREN = 'bilder/texturen/'


def stoff(farbe, bild=None, skala=1.0, rau=0.8, metall=0.0, relief=0.5, schmutz=(0.02, 0.018, 0.015), anteil=0.6, glut=0.0, nass=0.0, haut=0.0, korn=7.0):
    """Oberfläche aus Bild oder Farbe, darüber Schmutz in Flecken und ein Relief."""
    m = bpy.data.materials.new('stoff')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    ort = n.new('ShaderNodeTexCoord')
    fleck = n.new('ShaderNodeTexNoise')
    fleck.inputs['Scale'].default_value = 2.2
    fleck.inputs['Detail'].default_value = 8
    fein = n.new('ShaderNodeTexNoise')
    fein.inputs['Scale'].default_value = korn
    fein.inputs['Detail'].default_value = 10
    for t in (fleck, fein):
        l.new(ort.outputs['Object'], t.inputs['Vector'])
    misch = n.new('ShaderNodeMix')
    misch.data_type = 'RGBA'
    if bild:
        lage = n.new('ShaderNodeMapping')
        lage.inputs['Scale'].default_value = (skala,) * 3
        l.new(ort.outputs['Object'], lage.inputs['Vector'])
        t = n.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(bpy.path.abspath(bild), check_existing=True)
        t.projection, t.projection_blend = 'BOX', 0.3
        l.new(lage.outputs[0], t.inputs[0])
        ton = n.new('ShaderNodeMix')
        ton.data_type, ton.blend_type = 'RGBA', 'MULTIPLY'
        ton.inputs[0].default_value = 1
        l.new(t.outputs[0], ton.inputs[6])
        ton.inputs[7].default_value = (*farbe, 1)
        l.new(ton.outputs[2], misch.inputs[6])
    else:
        misch.inputs[6].default_value = (*farbe, 1)
    misch.inputs[7].default_value = (*schmutz, 1)
    stufe = n.new('ShaderNodeMapRange')
    stufe.inputs[1].default_value, stufe.inputs[2].default_value = 0.42, 0.68
    stufe.inputs[4].default_value = anteil
    l.new(fleck.outputs[0], stufe.inputs[0])
    l.new(stufe.outputs[0], misch.inputs[0])
    l.new(misch.outputs[2], b.inputs['Base Color'])
    if bild:
        hoehe = n.new('ShaderNodeMath')
        l.new(t.outputs[0], hoehe.inputs[0])
        l.new(fein.outputs[0], hoehe.inputs[1])
    else:
        hoehe = fein
    beule = n.new('ShaderNodeBump')
    beule.inputs['Strength'].default_value = relief
    beule.inputs['Distance'].default_value = 0.06
    l.new(hoehe.outputs[0], beule.inputs['Height'])
    l.new(beule.outputs[0], b.inputs['Normal'])
    b.inputs['Roughness'].default_value = rau
    b.inputs['Metallic'].default_value = metall
    b.inputs['Coat Weight'].default_value = nass
    b.inputs['Coat Roughness'].default_value = 0.15
    if haut:
        b.inputs['Subsurface Weight'].default_value = haut
        b.inputs['Subsurface Radius'].default_value = (0.3, 0.08, 0.05)
    if glut:
        l.new(misch.outputs[2], b.inputs['Emission Color'])
        b.inputs['Emission Strength'].default_value = glut
    return m


def _fertig(o, m):
    if m:
        o.data.materials.append(m)
    return o


def rohr(punkte, radien, m, rund=6):
    """Gebogenes Rohr durch die Punkte, je Punkt ein Radius."""
    c = bpy.data.curves.new('rohr', 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps = '3D', 1, rund, True
    s = c.splines.new('NURBS')
    s.points.add(len(punkte) - 1)
    s.use_endpoint_u, s.order_u, s.resolution_u = True, 3, 6
    for p, ort, r in zip(s.points, punkte, radien):
        p.co, p.radius = (*ort, 1), r
    o = bpy.data.objects.new('rohr', c)
    bpy.context.collection.objects.link(o)
    return _fertig(o, m)


def verbeule(o, staerke, groesse, samen=0.0):
    """Verschiebt die Punkte entlang der Normalen nach einem Rauschen."""
    for v in o.data.vertices:
        p = v.co * groesse + Vector((samen, samen * 1.7, samen * 0.3))
        v.co += v.normal * (noise.fractal(p, 1.0, 2.0, 4) * staerke)
    return o


def klumpen(ort, masse, m, beule=0.12, groesse=1.6, samen=0.0, fein=4, glatt=True):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=fein, radius=1, location=ort)
    o = bpy.context.object
    o.scale = masse
    verbeule(o, beule, groesse, samen)
    if glatt:
        bpy.ops.object.shade_smooth()
    return _fertig(o, m)


def kasten(ort, masse, m, drehung=(0, 0, 0), rund=0.03, beule=0.02, samen=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=ort, rotation=drehung)
    o = bpy.context.object
    o.scale = masse
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new('rund', 'BEVEL')
    b.width, b.segments = rund, 2
    t = o.modifiers.new('fein', 'SUBSURF')
    t.subdivision_type, t.levels, t.render_levels = 'SIMPLE', 3, 3
    for mod in list(o.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    verbeule(o, beule, 2.3, samen or random.random() * 50)
    return _fertig(o, m)


def drehkoerper(profil, m, ort=(0, 0, 0), teile=48, drehung=(0, 0, 0)):
    """Profil [(Radius, Höhe)] um die z-Achse gedreht."""
    ecken, flaechen = [], []
    for r, z in profil:
        ecken += [(r * math.cos(k / teile * math.tau), r * math.sin(k / teile * math.tau), z) for k in range(teile)]
    for i in range(len(profil) - 1):
        for k in range(teile):
            a, b = i * teile + k, i * teile + (k + 1) % teile
            flaechen.append((a, b, b + teile, a + teile))
    me = bpy.data.meshes.new('dreh')
    me.from_pydata(ecken, [], flaechen)
    me.shade_smooth()
    o = bpy.data.objects.new('dreh', me)
    o.location, o.rotation_euler = ort, drehung
    bpy.context.collection.objects.link(o)
    return _fertig(o, m)


def kette(a, b, m, glied=0.07, durchhang=0.0):
    a, b = Vector(a), Vector(b)
    n = max(2, int((b - a).length / (glied * 1.25)))
    for k in range(n + 1):
        t = k / n
        p = a.lerp(b, t) - Vector((0, 0, durchhang * 4 * t * (1 - t)))
        bpy.ops.mesh.primitive_torus_add(major_radius=glied * 0.6, minor_radius=glied * 0.17, major_segments=14, minor_segments=6, location=p)
        o = bpy.context.object
        o.rotation_euler = ((b - a).to_track_quat('Y', 'Z').to_matrix().to_4x4() @ __import__('mathutils').Matrix.Rotation(k % 2 * math.pi / 2, 4, 'Y')).to_euler()
        _fertig(o, m)


def zufall(a, b):
    return random.uniform(a, b)
