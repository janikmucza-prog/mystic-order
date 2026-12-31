# Modelle der Küste: Schiffsrümpfe, Mast, Anker, Pfahlhaus, Wegweiser, Laterne.
import math
import random

import bpy
from mathutils import Vector

from .formen import STOFFE, TEXTUREN, drehkoerper, kasten, kette, klumpen, rohr, stoff, zufall


def holz(ton=(0.75, 0.68, 0.6)):
    return stoff(ton, TEXTUREN + 'mauer-marsch.webp', 0.9, relief=0.8, schmutz=(0.02, 0.028, 0.02), anteil=0.75)


def eisen():
    return stoff((0.5, 0.36, 0.28), STOFFE + 'eisen.webp', 1, 0.65, 0.6, schmutz=(0.12, 0.05, 0.02), anteil=0.7)


def _schale(u, v, laenge, breite, tiefe):
    """Punkt der Rumpfhaut: u 0 bis 1 vom Heck zum Bug, v -1 bis 1 von Bord zu Bord."""
    b = breite * math.sin(math.pi * min(0.98, 0.22 + u * 0.78)) ** 0.7
    w = v * 1.45
    return Vector((math.sin(w) * b, (u - 0.5) * laenge, tiefe * (1 - math.cos(w) ** 1.0) + tiefe * 0.55 * u**4))


def rumpf(samen, laenge=4.4, breite=0.95, tiefe=1.35, luecken=0.35, lage=0.42, dreh=0.3, sand=True):
    random.seed(samen)
    m, teile = holz(), []
    for i in range(12):
        u = i / 11
        ende = 1 if random.random() > 0.25 else zufall(0.4, 0.8)
        teile.append(rohr([_schale(u, v, laenge, breite, tiefe) for v in (-ende, -0.7 * ende, -0.35, 0, 0.35, 0.7, 1)], [0.05] * 7, m, 2))
    teile.append(rohr([_schale(u / 8, 0, laenge, breite, tiefe) - Vector((0, 0, 0.05)) for u in range(9)] + [Vector((0, laenge * 0.6, tiefe * 1.9))], [0.09] * 9 + [0.06], m, 2))
    reihen = 9
    for r in range(-reihen, reihen):
        u = 0.0
        while u < 1:
            ende = min(1, u + zufall(0.2, 0.5))
            if random.random() > luecken + 0.3 * abs(r) / reihen:
                v0, v1, n = r / reihen, (r + 0.93) / reihen, 8
                ecken = [_schale(u + (ende - u) * k / n, v, laenge, breite * 1.04, tiefe) for k in range(n + 1) for v in (v0, v1)]
                me = bpy.data.meshes.new('planke')
                me.from_pydata(ecken, [], [(2 * k, 2 * k + 1, 2 * k + 3, 2 * k + 2) for k in range(n)])
                o = bpy.data.objects.new('planke', me)
                bpy.context.collection.objects.link(o)
                o.modifiers.new('dick', 'SOLIDIFY').thickness = 0.045
                o.data.materials.append(m)
                teile.append(o)
            u = ende + 0.01
    wurzel = bpy.data.objects.new('schiff', None)
    bpy.context.collection.objects.link(wurzel)
    for o in teile:
        o.parent = wurzel
    wurzel.rotation_euler = (0.06, lage, dreh)
    wurzel.location = (0, 0, -0.05)
    if sand:
        klumpen((0, 0, -0.12), (1.2, 2.1, 0.3), stoff((0.07, 0.07, 0.07), rau=0.9, relief=0.8), 0.2, 1.4, samen)


def mast():
    random.seed(8)
    m, seil, tuch = holz(), stoff((0.14, 0.11, 0.07), rau=1), stoff((0.3, 0.28, 0.23), rau=1, relief=0.6, anteil=0.8, korn=20)
    rohr([(-0.3, -0.3, -0.1), (0, 0, 1.6), (0.35, 0.35, 3.3)], [0.13, 0.11, 0.07], m)
    rohr([(-0.75, -0.55, 2.35), (0.15, 0.2, 2.5), (1.15, 1.05, 2.45)], [0.05, 0.065, 0.04], m)
    n, h, ecken = 26, 20, []
    for i in range(n + 1):
        t = i / n
        fetzen = 1.35 * (0.5 + 0.5 * abs(math.sin(i * 1.9) * math.cos(i * 0.7)))
        for k in range(h + 1):
            s = k / h
            bausch = math.sin(t * math.pi * 3) * 0.12 * s + 0.12 * math.sin(s * 3)
            ecken.append((-0.7 + 1.8 * t + bausch, -0.52 + 1.52 * t - bausch, 2.42 - s * fetzen))
    me = bpy.data.meshes.new('segel')
    me.from_pydata(ecken, [], [(i * (h + 1) + k, i * (h + 1) + k + 1, (i + 1) * (h + 1) + k + 1, (i + 1) * (h + 1) + k) for i in range(n) for k in range(h) if random.random() > 0.06])
    me.shade_smooth()
    o = bpy.data.objects.new('segel', me)
    o.data.materials.append(tuch)
    bpy.context.collection.objects.link(o)
    for z in ((-1.2, 0.3, 0), (1.0, -0.3, 0), (1.3, 1.0, 0)):
        rohr([(0.3, 0.3, 3.1), Vector((0.3, 0.3, 3.1)).lerp(Vector(z), 0.5) - Vector((0, 0, 0.2)), z], [0.014] * 3, seil, 1)


def anker():
    m = eisen()
    rohr([(0.05, 0.05, 0.1), (-0.05, 0, 0.9), (-0.25, -0.2, 1.8)], [0.09, 0.075, 0.07], m)
    rohr([(-0.6, -0.55, 0.75), (-0.5, -0.4, 0.25), (0.05, 0.05, 0), (0.55, 0.6, 0.3), (0.75, 0.75, 0.85)], [0.02, 0.09, 0.12, 0.09, 0.02], m)
    rohr([(-0.62, 0.15, 1.5), (0.18, -0.5, 1.62)], [0.05, 0.05], m)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.16, minor_radius=0.03, location=(-0.29, -0.23, 1.98), rotation=(1.2, 0.3, 0.5))
    bpy.context.object.data.materials.append(m)
    kette((-0.29, -0.23, 1.82), (0.2, -0.9, 0.05), m, 0.11, 0.15)


def pfahlhaus():
    random.seed(4)
    m = holz()
    stroh = stoff((0.12, 0.11, 0.075), rau=1, relief=1, korn=30)
    licht = stoff((1, 0.33, 0.06), glut=1.7, anteil=0)
    for x in (-0.75, 0, 0.75):
        for y in (-0.6, 0.6):
            rohr([(x + zufall(-0.1, 0.1), y + zufall(-0.1, 0.1), -0.1), (x, y, 1.0)], [0.075, 0.065], m, 3)
    kasten((0, 0, 1.03), (2.0, 1.7, 0.09), m)
    for k in range(9):
        kasten((-0.8 + k * 0.2, -0.62, 1.6), (0.18, 0.06, 1.1 + zufall(-0.05, 0.05)), m, (0, zufall(-0.03, 0.03), 0), 0.015, 0.01)
        kasten((0.8, -0.6 + k * 0.15, 1.6), (0.06, 0.135, 1.1 + zufall(-0.05, 0.05)), m, (zufall(-0.03, 0.03), 0, 0), 0.015, 0.01)
    kasten((0, 0, 1.6), (1.6, 1.2, 1.05), stoff((0.02, 0.02, 0.02)), rund=0.01, beule=0)
    kasten((-0.25, -0.66, 1.65), (0.26, 0.03, 0.3), licht, rund=0.005, beule=0)
    kasten((0.84, 0.05, 1.65), (0.03, 0.24, 0.28), licht, rund=0.005, beule=0)
    for s in (-1, 1):
        for k in range(11):
            kasten((-1.0 + k * 0.2, s * 0.42, 2.43 + zufall(-0.02, 0.02)), (0.21, 1.15, 0.09), stroh, (-s * 0.72, 0, zufall(-0.05, 0.05)), 0.03, 0.05)
    rohr([(-1.1, 0, 2.8), (0, 0, 2.76), (1.1, 0, 2.82)], [0.05] * 3, m)
    for k in range(6):
        kasten((-0.3, -0.95 - k * 0.09, 0.95 - k * 0.17), (0.5, 0.09, 0.04), m)
    for x in (-0.55, -0.05):
        rohr([(x, -0.85, 1.05), (x, -1.45, -0.05)], [0.03] * 2, m, 2)


def laterne(farbe=(0.35, 1, 0.45)):
    m, e, l = holz((0.5, 0.45, 0.4)), eisen(), stoff(farbe, glut=4, anteil=0)
    rohr([(0, 0, -0.1), (0.04, 0, 0.9), (0, 0.02, 1.75), (0.16, 0.16, 1.98), (0.36, 0.36, 1.9)], [0.065, 0.055, 0.05, 0.04, 0.025], m)
    x = 0.36
    kette((x, x, 1.88), (x, x, 1.7), e, 0.05)
    drehkoerper([(0.02, 1.7), (0.13, 1.6), (0.12, 1.58)], e, (x, x, 0))
    drehkoerper([(0.02, 1.27), (0.12, 1.28), (0.12, 1.31), (0.02, 1.32)], e, (x, x, 0))
    klumpen((x, x, 1.43), (0.065, 0.065, 0.1), l, 0.1, 3)
    for k in range(6):
        a = k / 6 * math.tau
        rohr([(x + math.cos(a) * 0.11, x + math.sin(a) * 0.11, z) for z in (1.6, 1.45, 1.3)], [0.01] * 3, e, 1)


def wegweiser():
    random.seed(3)
    m = holz()
    rohr([(0, 0, -0.1), (0.03, 0.02, 0.8), (-0.03, 0, 1.75)], [0.08, 0.07, 0.055], m)
    kasten((0.22, 0.22, 1.5), (0.95, 0.05, 0.2), m, (0.02, 0.08, math.pi / 4))
    kasten((-0.15, -0.15, 1.2), (0.8, 0.05, 0.18), m, (0, -0.1, math.pi / 4))
    klumpen((-0.03, 0, 1.86), (0.1, 0.11, 0.12), stoff((0.5, 0.45, 0.33), rau=0.7), 0.06, 3, 2)
    for k in range(5):
        a = k * 1.3
        klumpen((math.cos(a) * 0.2, math.sin(a) * 0.2, 0.03), (0.13, 0.12, 0.09), stoff((0.12, 0.12, 0.12), relief=1), 0.2, 1.5, k, 3)
