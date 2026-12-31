# Vorgerenderte Gegner. Sie blicken nach -y; mit schlag=True stehen sie in Angriffshaltung.
import math
import random

from mathutils import Vector

from .formen import drehkoerper, kette, klumpen, rohr, stoff, zufall
from .leib import fleisch, knochen
from .strand import eisen


def _schaedel(ort, g, k, kiefer=0.0):
    x, y, z = ort
    dunkel = stoff((0.004, 0.004, 0.004), anteil=0)
    klumpen((x, y + 0.02 * g, z), (0.13 * g, 0.165 * g, 0.145 * g), k, 0.05, 3, 1)
    klumpen((x, y - 0.12 * g, z - 0.1 * g), (0.075 * g, 0.075 * g, 0.075 * g), k, 0.08, 3, 2)
    klumpen((x, y - 0.1 * g, z - 0.19 * g - kiefer), (0.07 * g, 0.08 * g, 0.03 * g), k, 0.08, 3, 5)
    for s in (-1, 1):
        klumpen((x + s * 0.055 * g, y - 0.13 * g, z - 0.015 * g), (0.036 * g, 0.035 * g, 0.04 * g), dunkel, 0, fein=2)
    klumpen((x, y - 0.185 * g, z - 0.075 * g), (0.016 * g, 0.02 * g, 0.025 * g), dunkel, 0, fein=2)


def laternengeist(schlag):
    """Lumpengestalt, deren Kopf eine Eisenlaterne mit kaltem Licht ist."""
    random.seed(7)
    tuch = stoff((0.085, 0.085, 0.075), rau=1, relief=0.8, schmutz=(0.02, 0.03, 0.025), anteil=0.8, korn=18)
    e, k = eisen(), knochen()
    licht = stoff((0.12, 1, 0.6), glut=3, anteil=0)
    o = drehkoerper([(0.5, 0.3), (0.42, 0.55), (0.34, 0.85), (0.29, 1.15), (0.3, 1.4), (0.2, 1.52), (0.08, 1.56)], tuch, teile=72)
    for v in o.data.vertices:
        a = math.atan2(v.co.y, v.co.x)
        unten = max(0, 1.3 - v.co.z)
        f = 1 + 0.12 * math.sin(a * 9 + v.co.z * 3) * unten
        v.co.x, v.co.y = v.co.x * f, v.co.y * f + unten * 0.12
        if v.co.z < 0.45:
            v.co.z += 0.32 * abs(math.sin(a * 7.3) * math.cos(a * 3.1)) - 0.12
    kette((0, 0, 1.5), (0, -0.06, 1.64), e, 0.06)
    y = -0.08
    drehkoerper([(0.02, 2.16), (0.09, 2.1), (0.2, 1.98), (0.19, 1.95)], e, (0, y, 0), 8)
    drehkoerper([(0.02, 1.6), (0.18, 1.61), (0.18, 1.65), (0.02, 1.66)], e, (0, y, 0), 8)
    klumpen((0, y, 1.79), (0.1, 0.1, 0.13), licht, 0.12, 3)
    for i in range(8):
        a = i / 8 * math.tau
        rohr([(math.cos(a) * 0.175, y + math.sin(a) * 0.175, z) for z in (1.97, 1.8, 1.63)], [0.014] * 3, e, 2)
    for s in (-1, 1):
        hand = Vector((s * 0.55, -0.35, 1.75)) if schlag else Vector((s * 0.42, -0.5, 1.0))
        elle = Vector((s * 0.52, -0.1, 1.35)) if schlag else Vector((s * 0.46, -0.16, 1.12))
        rohr([(s * 0.24, 0, 1.4), elle, hand], [0.1, 0.075, 0.04], tuch)
        for f in range(4):
            q = hand + Vector((s * 0.02 + (f - 1.5) * 0.05, -0.13, 0.06 if schlag else -0.12))
            rohr([hand, hand.lerp(q, 0.5) + Vector((0, 0, 0.03)), q], [0.02, 0.015, 0.006], k, 2)
    kette((-0.2, 0.1, 1.2), (0.35, 0.05, 0.75), e, 0.07, 0.1)


SCHRITT, STAND = 0.8, 0.55  # Felder je Doppelschritt, Anteil mit Bodenkontakt


def tritt(p):
    """Weg eines Spinnenfußes (vor, hoch): am Boden gleichmäßig zurück, in der Luft im Bogen nach vorn."""
    a = SCHRITT * STAND / 2
    if p < STAND:
        return a * (1 - 2 * p / STAND), 0
    u = (p - STAND) / (1 - STAND)
    return -a * math.cos(math.pi * u), 0.28 * math.sin(math.pi * u)


def rippenspinne(schlag, phase=None):
    """Brustkorb, der auf Knochenbeinen läuft. phase 0..1: Stelle im Doppelschritt."""
    random.seed(5)
    k, f = knochen(), fleisch()
    z = 0.78 if schlag else 0.62
    neig = 0.3 if schlag else 0.05
    ort = lambda y, h=0.0: Vector((0, y, z + h - y * neig))
    rohr([ort(0.6), ort(0.3, 0.12), ort(0, 0.15), ort(-0.35, 0.1), ort(-0.55, 0.12)], [0.03, 0.055, 0.06, 0.055, 0.045], k)
    for i in range(6):
        y, b = -0.32 + i * 0.13, 0.3 - abs(i - 2) * 0.035
        for s in (-1, 1):
            p = ort(y, 0.12)
            rohr([p, p + Vector((s * b, 0, -0.02)), p + Vector((s * b * 0.95, -0.05, -0.28)), p + Vector((s * 0.05, -0.09, -0.36))], [0.03, 0.028, 0.024, 0.012], k, 3)
    klumpen(ort(0, -0.08), (0.17, 0.27, 0.13), f, 0.35, 2, 3)
    klumpen(ort(0.02, -0.1), (0.08, 0.1, 0.08), stoff((1, 0.25, 0.05), glut=3, anteil=0.5), 0.2, 3)
    for i in range(4):
        for s in (-1, 1):
            a = -0.75 + i * 0.5
            hoch = schlag and i == 0
            p = ort(-0.25 + i * 0.18, 0.08)
            knie = p + Vector((s * 0.48, a * 0.35, 0.42 + (0.15 if hoch else 0)))
            fuss = Vector((s * (0.42 if hoch else 0.92), a * 0.9 - (0.35 if hoch else 0), 1.2 if hoch else 0))
            if phase is not None:
                # Immer vier Beine stehen, die anderen vier greifen vor
                vor, auf = tritt((phase + (i + (s > 0)) % 2 * 0.5) % 1)
                fuss += Vector((0, -vor, auf))
                knie += Vector((0, -vor * 0.45, auf * 0.6))
            rohr([p, p.lerp(knie, 0.5) + Vector((0, 0, 0.03)), knie], [0.045, 0.03, 0.045], k, 4)
            rohr([knie, knie.lerp(fuss, 0.4) + Vector((s * 0.05, 0, 0.03)), fuss], [0.045, 0.028, 0.004], k, 4)
    _schaedel(ort(-0.68, 0.1), 1.25, k, 0.06 if schlag else 0)


def nebelqualle(schlag):
    """Schwebende Qualle mit einem Auge in der Glocke."""
    random.seed(3)
    haut = stoff((0.24, 0.34, 0.33), rau=0.2, relief=0.35, schmutz=(0.05, 0.1, 0.11), anteil=0.9, nass=1, haut=0.35, korn=4)
    ader = stoff((0.12, 0.62, 0.55), glut=0.5, anteil=0.9)
    h = 1.35
    b = 1.18 if schlag else 1
    drehkoerper([(0.02, h + 0.5), (0.24, h + 0.45), (0.42 * b, h + 0.26), (0.5 * b, h + 0.02), (0.44 * b, h - 0.1), (0.36 * b, h - 0.05), (0.2, h + 0.05), (0.02, h + 0.06)], haut, teile=56)
    for i in range(9):
        a = i / 9 * math.tau + 0.2
        rohr([(math.cos(a) * r * (b if r > 0.3 else 1), math.sin(a) * r * (b if r > 0.3 else 1), h + z) for r, z in ((0.05, 0.505), (0.25, 0.455), (0.43, 0.26), (0.507, 0.03))], [0.008, 0.014, 0.016, 0.02], ader, 2)
    y = -0.36 * b
    klumpen((0, y, h + 0.17), (0.17, 0.15, 0.17), stoff((0.75, 0.72, 0.58), rau=0.15, nass=1, relief=0.1, schmutz=(0.5, 0.12, 0.08), anteil=0.5), 0.0)
    klumpen((0, y - 0.115, h + 0.165), (0.085, 0.05, 0.1), stoff((0.85, 0.5, 0.04), glut=1.3, anteil=0.3), 0.0)
    klumpen((0, y - 0.155, h + 0.165), (0.022, 0.03, 0.075), stoff((0.003, 0.003, 0.003), anteil=0), 0.0)
    for i in range(22):
        a, d, l = zufall(0, math.tau), zufall(0.08, 0.4) * b, zufall(0.5, 1.2)
        x, yy = math.cos(a) * d, math.sin(a) * d
        w = 0.7 if schlag else 0.18
        rohr([(x, yy, h)] + [(x + zufall(-w, w) * t * 0.8 + x * t * (1.2 if schlag else 0.2), yy + zufall(-w, w) * t * 0.8, h - l * t * (0.8 if schlag else 1)) for t in (0.35, 0.7, 1)], [0.03, 0.022, 0.015, 0.004], ader if i % 5 == 0 else haut, 3)


def kokon(schlag):
    """Netzsack voller Brut, von Strängen gehalten."""
    random.seed(8)
    netz = stoff((0.3, 0.28, 0.2), rau=0.9, relief=0.6)
    sack = stoff((0.3, 0.26, 0.19), rau=0.4, relief=0.9, schmutz=(0.1, 0.04, 0.03), anteil=0.9, nass=0.5, haut=0.3, korn=5)
    glut = stoff((0.8, 0.75, 0.2), glut=3.2 if schlag else 1.2, anteil=0.6)
    b = 1.13 if schlag else 1
    klumpen((0, 0, 0.72), (0.46 * b, 0.44 * b, 0.68), sack, 0.2, 2, 4)
    for x, y, z, r in ((0.2, -0.37, 0.75, 0.15), (-0.2, -0.36, 0.5, 0.17), (-0.05, -0.38, 1.0, 0.12), (0.3, -0.25, 0.4, 0.13)):
        klumpen((x * b, y * b, z), (r, r * 0.6, r * 1.1), glut, 0.15, 3, z)
    for i in range(12):
        a = i / 12 * math.tau
        rohr([(math.cos(a + t * 1.4) * 0.5 * b * math.sin(math.pi * (0.12 + t * 0.8)), math.sin(a + t * 1.4) * 0.48 * b * math.sin(math.pi * (0.12 + t * 0.8)), 1.42 - t * 1.36) for t in (0, 0.2, 0.4, 0.6, 0.8, 1)], [0.018] * 6, netz, 2)
        rohr([(math.cos(a - t * 1.4) * 0.5 * b * math.sin(math.pi * (0.12 + t * 0.8)), math.sin(a - t * 1.4) * 0.48 * b * math.sin(math.pi * (0.12 + t * 0.8)), 1.42 - t * 1.36) for t in (0, 0.2, 0.4, 0.6, 0.8, 1)], [0.015] * 6, netz, 2)
        w = zufall(0.7, 1.05)
        rohr([(math.cos(a) * 0.3, math.sin(a) * 0.3, zufall(0.2, 1.1)), (math.cos(a) * w * 0.7, math.sin(a) * w * 0.7, 0.15), (math.cos(a) * w, math.sin(a) * w, -0.02)], [0.03, 0.02, 0.012], netz, 2)
    k = knochen()
    for s in (-1, 1):
        rohr([(s * 0.3, -0.3, 0.95), (s * 0.5, -0.5, 1.15 if schlag else 1.0), (s * 0.45, -0.7, 1.4 if schlag else 0.85)], [0.05, 0.035, 0.03], k)


def herz(schlag):
    """Das Herz der Lauge: riesiger Muskel in Salzplatten und Ankerketten."""
    random.seed(12)
    f, dunkel = fleisch((0.15, 0.018, 0.018)), fleisch((0.06, 0.014, 0.024), 0.3)
    salz = stoff((0.6, 0.6, 0.56), rau=0.5, relief=1, schmutz=(0.2, 0.08, 0.06), anteil=0.7)
    glut = stoff((1, 0.3, 0.06), glut=7 if schlag else 2.6, anteil=0.45)
    e = eisen()
    b = 1.1 if schlag else 1
    klumpen((0, 0, 1.45), (0.95 * b, 0.82 * b, 1.1 * b), f, 0.2, 1.2, 3, 5)
    klumpen((0.42, -0.1, 1.95), (0.6 * b, 0.58 * b, 0.62 * b), f, 0.22, 1.4, 8, 5)
    klumpen((-0.45, -0.1, 1.95), (0.55 * b, 0.55 * b, 0.58 * b), dunkel, 0.22, 1.4, 5, 5)
    for p, r in (([(0.1, 0, 2.4), (0.15, 0.1, 3.0), (0.55, 0.2, 3.35), (1.05, 0.3, 3.05)], 0.24), ([(-0.35, 0, 2.3), (-0.5, 0.1, 2.95), (-0.95, 0.1, 3.25)], 0.2), ([(-0.05, 0.1, 2.4), (-0.1, 0.2, 3.3), (-0.2, 0.3, 3.75)], 0.17)):
        rohr(p, [r, r * 0.95, r * 0.85, r * 0.8][: len(p)], dunkel, 8)
    for i in range(16):
        a = i / 16 * math.tau + zufall(-0.1, 0.1)
        w = zufall(1.3, 2.0)
        rohr([(math.cos(a) * 0.5, math.sin(a) * 0.45, zufall(0.5, 1.1)), (math.cos(a) * 0.95, math.sin(a) * 0.9, 0.35), (math.cos(a + 0.2) * w, math.sin(a + 0.2) * w, 0.02), (math.cos(a + 0.35) * w * 1.25, math.sin(a + 0.35) * w * 1.25, -0.08)], [0.17, 0.13, 0.07, 0.015], f if i % 3 else dunkel, 5)
    for i in range(15):
        a, z = zufall(math.pi * 0.95, math.pi * 2.05), zufall(0.9, 2.1)
        d = 0.93 * b
        n = Vector((math.cos(a) * d, math.sin(a) * d * 0.86, z))
        rohr([n, n + Vector((zufall(-0.2, 0.2), 0, zufall(0.15, 0.3))), n + Vector((zufall(-0.4, 0.4), 0.03, zufall(0.35, 0.6)))], [0.05, 0.035, 0.01], glut, 3)
    for i in range(14):
        a = math.pi * 0.98 + i * 0.24
        klumpen((math.cos(a) * 0.86 * b, math.sin(a) * 0.76 * b, zufall(0.7, 2.4)), (zufall(0.16, 0.34), 0.2, zufall(0.2, 0.42)), salz, 0.55, 1.5, i * 3.1, 3, False)
    kette((-1.7, -1.2, 0.05), (-0.55, -0.72, 1.5), e, 0.2, 0.15)
    kette((1.8, -0.9, 0.05), (0.75, -0.6, 1.65), e, 0.2, 0.15)
