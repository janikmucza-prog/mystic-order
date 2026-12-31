# Modelle der Wildnis: tote Bäume, Dornen, Schilf, Salznadeln.
import math
import random

from mathutils import Vector

from .formen import STOFFE, klumpen, kette, rohr, stoff, zufall


def rinde(ton=(0.5, 0.45, 0.42)):
    return stoff(ton, STOFFE + 'rinde.webp', 1.1, relief=1.0, schmutz=(0.03, 0.035, 0.02), anteil=0.5)


def ast(ort, richtung, laenge, dick, tiefe, m, knorrig=0.35):
    p, r = Vector(ort), Vector(richtung).normalized()
    punkte, radien = [p.copy()], [dick]
    for k in range(5):
        r = (r + Vector((zufall(-1, 1), zufall(-1, 1), zufall(-0.6, 0.7))) * knorrig).normalized()
        p = p + r * laenge / 5
        punkte.append(p.copy())
        radien.append(dick * (1 - 0.13 * (k + 1)))
        if tiefe and k >= 1 and random.random() < 0.85:
            seite = (r + Vector((zufall(-1, 1), zufall(-1, 1), zufall(-0.25, 0.7))) * 1.1).normalized()
            ast(p, seite, laenge * zufall(0.45, 0.72), radien[-1] * 0.6, tiefe - 1, m, knorrig + 0.05)
    if not tiefe:
        radien[-1] = 0.004
    rohr(punkte, radien, m, 4 if tiefe > 1 else 2)
    return punkte


def baum(samen, hoehe=2.6, neigung=0.15, last=None):
    random.seed(samen)
    m = rinde()
    for k in range(7):
        a = k / 7 * math.tau + zufall(-0.3, 0.3)
        w = zufall(0.28, 0.85)
        b = a + zufall(-0.6, 0.6)
        rohr([(0, 0, 0.42), (math.cos(a) * 0.2, math.sin(a) * 0.2, 0.16), (math.cos(a) * w, math.sin(a) * w, 0.03), (math.cos(b) * w * 1.5, math.sin(b) * w * 1.5, -0.08)], [0.13, 0.11, 0.07, 0.02], m)
    stamm = ast((0, 0, 0), (neigung, neigung * 0.5, 1), hoehe * 0.62, 0.23, 3, m, 0.28)
    klumpen((0.02, 0, 0.3), (0.24, 0.24, 0.34), m, 0.3, 2.2, samen)
    if last:
        last(stamm[-1] + Vector((0.35, -0.35, 0.1)))


def gehaengter(ort):
    """In Netze gewickelter Leib, der an einem Seil hängt."""
    seil = stoff((0.2, 0.16, 0.1), rau=1)
    tuch = stoff((0.36, 0.33, 0.26), rau=0.95, relief=1, korn=16)
    ort = Vector(ort)
    rohr([ort + Vector((-0.3, 0.3, 0)), ort, ort - Vector((0, 0, 0.5))], [0.05, 0.02, 0.015], seil)
    klumpen(ort - Vector((0, 0, 0.62)), (0.1, 0.1, 0.12), tuch, 0.1, 3)
    klumpen(ort - Vector((0, 0, 0.98)), (0.16, 0.13, 0.32), tuch, 0.16, 3, 4)
    klumpen(ort - Vector((0, 0, 1.36)), (0.09, 0.09, 0.22), tuch, 0.12, 3, 7)
    for k in range(9):
        z = -0.6 - k * 0.1
        b = 0.17 - abs(k - 4) * 0.012
        rohr([ort + Vector((math.cos(t) * b, math.sin(t) * b, z + t * 0.02)) for t in (i / 10 * math.tau for i in range(11))], [0.012] * 11, seil, 2)


def dornen(samen):
    random.seed(samen)
    m = rinde((0.42, 0.36, 0.34))
    for _ in range(12):
        a, w = zufall(0, math.tau), zufall(0.3, 0.75)
        p = Vector((zufall(-0.35, 0.35), zufall(-0.35, 0.35), 0))
        q = p + Vector((math.cos(a) * w, math.sin(a) * w, 0))
        punkte = [p, p.lerp(q, 0.3) + Vector((0, 0, zufall(0.2, 0.5))), p.lerp(q, 0.7) + Vector((0, 0, zufall(0.15, 0.45))), q]
        rohr(punkte, [0.045, 0.035, 0.025, 0.012], m, 2)
        for k in range(6):
            o = Vector(punkte[1]).lerp(Vector(punkte[2]), k / 5)
            rohr([o, o + Vector((zufall(-0.12, 0.12), zufall(-0.12, 0.12), zufall(0.02, 0.14)))], [0.014, 0.002], m, 1)


def schilf(samen):
    random.seed(samen)
    halm = stoff((0.2, 0.19, 0.09), rau=0.9, anteil=0.4)
    kolben = stoff((0.09, 0.05, 0.03), rau=1)
    for k in range(46):
        a, w = zufall(0, math.tau), zufall(0, 0.42)
        x, y, h = math.cos(a) * w, math.sin(a) * w, zufall(0.7, 1.5)
        nx, ny = zufall(-0.3, 0.3), zufall(-0.3, 0.3)
        rohr([(x, y, 0), (x + nx * 0.3, y + ny * 0.3, h * 0.6), (x + nx, y + ny, h)], [0.017, 0.013, 0.003], halm, 1)
        if k % 5 == 0:
            rohr([(x + nx * 0.55, y + ny * 0.55, h * 0.8), (x + nx * 0.85, y + ny * 0.85, h * 0.98)], [0.035, 0.03], kolben, 3)


def salznadel(samen, hoehe=2.4):
    random.seed(samen)
    salz = stoff((0.68, 0.7, 0.68), rau=0.4, relief=1.0, schmutz=(0.16, 0.14, 0.1), anteil=0.85, haut=0.1, korn=4.5)
    for k in range(9):
        a, w = zufall(0, math.tau), 0 if k == 0 else zufall(0.2, 0.55)
        h = hoehe if k == 0 else zufall(0.4, hoehe * 0.6)
        b = 0.24 if k == 0 else zufall(0.08, 0.17)
        x, y = math.cos(a) * w, math.sin(a) * w
        n = (x * 0.35 + zufall(-0.1, 0.1), y * 0.35 + zufall(-0.1, 0.1))
        o = rohr([(x, y, -0.1), (x + n[0] * 0.4, y + n[1] * 0.4, h * 0.45), (x + n[0], y + n[1], h)], [b, b * 0.75, 0.01], salz, 0)
        o.data.bevel_resolution = 1


def kaefig():
    """Eiserner Schandkäfig am Pfahl."""
    random.seed(5)
    holz, eisen = rinde((0.5, 0.42, 0.36)), stoff((0.35, 0.28, 0.24), STOFFE + 'eisen.webp', 1, 0.6, 0.7)
    knochen = stoff((0.5, 0.45, 0.33), rau=0.7)
    rohr([(0, 0, 0), (0.03, 0.02, 1.4), (-0.02, 0, 2.7)], [0.1, 0.085, 0.075], holz)
    rohr([(-0.12, -0.12, 2.5), (0.5, 0.5, 2.62)], [0.06, 0.045], holz)
    rohr([(0, 0, 2.05), (0.28, 0.28, 2.52)], [0.035, 0.035], holz)
    x, y = 0.44, 0.44
    kette((x, y, 2.58), (x, y, 2.2), eisen)
    for z, r in ((2.15, 0.09), (1.85, 0.2), (1.45, 0.22), (1.05, 0.17)):
        rohr([(x + math.cos(t / 12 * math.tau) * r, y + math.sin(t / 12 * math.tau) * r, z) for t in range(13)], [0.016] * 13, eisen, 2)
    for k in range(8):
        a = k / 8 * math.tau
        rohr([(x + math.cos(a) * r, y + math.sin(a) * r, z) for z, r in ((2.15, 0.09), (1.85, 0.2), (1.45, 0.22), (1.05, 0.17), (0.98, 0.02))], [0.014] * 5, eisen, 2)
    klumpen((x + 0.02, y - 0.04, 1.72), (0.075, 0.085, 0.09), knochen, 0.05, 3, 2)
    rohr([(x, y, 1.62), (x - 0.03, y + 0.02, 1.3), (x, y, 1.12)], [0.03, 0.028, 0.05], knochen)
    for z in (1.55, 1.47, 1.39):
        rohr([(x + math.cos(t) * 0.1, y + math.sin(t) * 0.1, z) for t in (0, 1, 2, 3, 4, 5, 6)], [0.012] * 7, knochen, 2)
