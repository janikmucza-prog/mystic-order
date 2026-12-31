# Bausteine für Fels und Höhle: kantige Brocken, ausgehöhlte Felsen, Stufen, Boden mit Loch, Stoffe, die in Schwarz oder Licht übergehen.
import math
import random

import bmesh
import bpy
from mathutils import Vector, noise

from .formen import TEXTUREN, kasten, stoff, zufall


def tiefe(m, achse, vorn, hinten, licht=None):
    """Der Stoff geht zwischen zwei Stellen der Achse (in der Welt) in Schwarz über, mit licht = (Farbe, Stärke) ins Helle."""
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    ort, teile = n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeSeparateXYZ')
    l.new(ort.outputs['Position'], teile.inputs[0])
    stufe = n.new('ShaderNodeMapRange')
    stufe.interpolation_type = 'SMOOTHSTEP'
    stufe.inputs[1].default_value, stufe.inputs[2].default_value = vorn, hinten
    stufe.inputs[3].default_value, stufe.inputs[4].default_value = (0, licht[1]) if licht else (1, 0)
    l.new(teile.outputs[achse], stufe.inputs[0])
    if licht:
        b.inputs['Emission Color'].default_value = (*licht[0], 1)
        l.new(stufe.outputs[0], b.inputs['Emission Strength'])
        return m
    mal = n.new('ShaderNodeMix')
    mal.data_type, mal.blend_type = 'RGBA', 'MULTIPLY'
    mal.inputs[0].default_value = 1
    l.new(b.inputs['Base Color'].links[0].from_socket, mal.inputs[6])
    l.new(stufe.outputs[0], mal.inputs[7])
    l.new(mal.outputs[2], b.inputs['Base Color'])
    b.inputs['Specular IOR Level'].default_value = 0.0
    return m


def gestein(ton=(0.92, 0.84, 0.76), moos=(0.045, 0.05, 0.03)):
    return stoff(ton, TEXTUREN + 'mauer-fels.webp', 0.42, rau=0.97, relief=1, schmutz=moos, anteil=0.5, korn=10)


def quader(ton=(0.8, 0.77, 0.72)):
    return stoff(ton, TEXTUREN + 'mauer-fels.webp', 0.3, rau=0.95, relief=0.9, schmutz=(0.04, 0.055, 0.028), anteil=0.45, korn=12)


def schwarz():
    m = bpy.data.materials.new('schwarz')
    m.use_nodes = True
    n = m.node_tree.nodes
    n.clear()
    aus, licht = n.new('ShaderNodeOutputMaterial'), n.new('ShaderNodeEmission')
    licht.inputs[0].default_value = (0.0008, 0.0008, 0.001, 1)
    m.node_tree.links.new(licht.outputs[0], aus.inputs[0])
    return m


def netz(ecken, flaechen, m, name='netz'):
    me = bpy.data.meshes.new(name)
    me.from_pydata(ecken, [], flaechen)
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    o.data.materials.append(m)
    return o


def erdboden(loch=None):
    """Unsichtbarer Boden, der verdeckt, was unter der Erde liegt. loch: Umriss einer Öffnung gegen den Uhrzeigersinn."""
    m = bpy.data.materials.new('boden')
    m.use_nodes = True
    n = m.node_tree.nodes
    n.clear()
    m.node_tree.links.new(n.new('ShaderNodeHoldout').outputs[0], n.new('ShaderNodeOutputMaterial').inputs[0])
    if not loch:
        return netz([(-12, -12, 0), (12, -12, 0), (12, 12, 0), (-12, 12, 0)], [(0, 1, 2, 3)], m)
    k = len(loch)
    mitte = sum((Vector(p) for p in loch), Vector((0, 0))) / k
    weit = [mitte + (Vector(p) - mitte).normalized() * 9 for p in loch]
    ecken = [(*p, 0) for p in loch] + [(*p, 0) for p in weit]
    return netz(ecken, [(i, k + i, k + (i + 1) % k, (i + 1) % k) for i in range(k)], m)


def hoehle(m, breit, hoch, tief):
    """Körper, der aus dem Fels geschnitten wird: unten breit, oben ein schiefer Bogen."""
    n, ecken = 28, []
    for y, eng in ((-2.5, 1.0), (tief, 0.86)):
        for k in range(n):
            a = k / (n - 1) * math.pi
            w = 1 + noise.noise(Vector((math.cos(a) * 1.7, math.sin(a) * 1.7, 8))) * 0.28
            ecken.append((math.cos(a) * breit * w * eng, y, max(0.0, math.sin(a)) ** 0.75 * hoch * w * eng + 0.02))
    flaechen = [(k, k + 1, n + k + 1, n + k) for k in range(n - 1)] + [(n - 1, 0, n, 2 * n - 1), tuple(range(n))[::-1], tuple(range(n, 2 * n))]
    o = netz(ecken, flaechen, m, 'hoehle')
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    return o


def schneide(o, breit, hoch, tief, m):
    """Gräbt die Öffnung in den Fels. Ihre Innenseite bekommt den Stoff m."""
    s = hoehle(m, breit, hoch, tief)
    b = o.modifiers.new('loch', 'BOOLEAN')
    b.object, b.operation, b.solver, b.material_mode = s, 'DIFFERENCE', 'EXACT', 'TRANSFER'
    wende_an(o)
    bpy.data.objects.remove(s)


def wende_an(o):
    bpy.context.view_layer.objects.active = o
    for mod in list(o.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)


def vernetze(o, weite):
    r = o.modifiers.new('netz', 'REMESH')
    r.mode, r.voxel_size, r.use_smooth_shade = 'VOXEL', weite, True
    wende_an(o)


def fels(ort, masse, m, samen, rau=0.1, ecken=17):
    """Kantiger Brocken: die Hülle um zufällige Punkte, die Kanten abgewittert."""
    zahl = random.Random(samen * 97)
    bm = bmesh.new()
    for _ in range(ecken):
        v = Vector([zahl.gauss(0, 1) for _ in range(3)]).normalized() * zahl.uniform(0.86, 1.16)
        bm.verts.new((v.x * masse[0], v.y * masse[1], v.z * masse[2]))
    aus = bmesh.ops.convex_hull(bm, input=bm.verts)
    bmesh.ops.delete(bm, geom=list({*aus['geom_interior'], *aus['geom_unused']}), context='VERTS')
    me = bpy.data.meshes.new('fels')
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new('fels', me)
    o.location = ort
    bpy.context.collection.objects.link(o)
    mittel = sum(masse) / 3
    vernetze(o, max(0.018, mittel * 0.05))
    for v in o.data.vertices:
        p = v.co / mittel + Vector((samen, samen * 1.7, samen * 0.3))
        v.co += v.normal * mittel * rau * (noise.fractal(p * 1.6, 1.0, 2.0, 5) - abs(noise.noise(p * 2.6)) * 0.6)
    o.data.materials.append(m)
    return o


def verschmilz(teile, weite=0.05):
    """Macht aus mehreren Brocken einen einzigen Fels."""
    bpy.ops.object.select_all(action='DESELECT')
    for o in teile:
        o.select_set(True)
    bpy.context.view_layer.objects.active = teile[0]
    bpy.ops.object.join()
    o = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    m = o.data.materials[0]
    vernetze(o, weite)
    o.data.materials.clear()
    o.data.materials.append(m)
    return o


def geroell(m, orte, von=0.1, bis=0.26):
    for x, y in orte:
        g = zufall(von, bis)
        fels((x, y, g * 0.35), (g, g * 0.9, g * 0.75), m, zufall(0, 40), 0.1, 11)


def stufen(m, n, tritt, hoch, breit, y0=0.0, x0=0.0, wirr=0.05, roh=True):
    """Treppe nach +y. hoch: Höhe je Stufe, negativ nach unten."""
    for k in range(n):
        z = (k + (1 if hoch > 0 else 0)) * hoch
        dick = abs(hoch) + 0.35
        mitte = (x0 + zufall(-wirr, wirr), y0 + (k + 0.5) * tritt, z - dick / 2)
        masse = (breit * 2 * zufall(0.96, 1.05), tritt * 1.2, dick)
        kasten(mitte, masse, m, (zufall(-wirr, wirr) * 0.6, zufall(-wirr, wirr) * 0.6, zufall(-wirr, wirr) * 1.5), 0.07 if roh else 0.025, 0.09 if roh else 0.02)


def lampe(ort, ziel, farbe, staerke):
    d = bpy.data.lights.new('tag', 'AREA')
    d.energy, d.color, d.size = staerke, farbe, 0.8
    o = bpy.data.objects.new('tag', d)
    bpy.context.collection.objects.link(o)
    o.location = ort
    o.rotation_euler = (Vector(ziel) - o.location).to_track_quat('-Z', 'Y').to_euler()


def aufgang(m, n, tritt, hoch, breit, y0, wirr, roh):
    """Stufen nach oben. Rechts enden sie dort, wo der Rahmen sie ohnehin verdeckt."""
    for k in range(n):
        y = y0 + (k + 0.5) * tritt
        rechts = min(breit, breit + 0.15 - max(0, y))
        masse = (breit + rechts, tritt * 1.25, (k + 1) * hoch + 0.3)
        ort = ((rechts - breit) / 2, y, (k + 1) * hoch - masse[2] / 2)
        dreh = tuple(zufall(-wirr, wirr) for _ in range(3))
        kasten(ort, masse, m, dreh, 0.06 if roh else 0.02, 0.07 if roh else 0.015)
