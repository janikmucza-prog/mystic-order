# Modelle der versunkenen Höfe und des Leuchtturms: Kreuze, Statue, Kerzen, Glocke, Altar, Leuchtfeuer.
import math
import random

from .formen import TEXTUREN, drehkoerper, kasten, kette, klumpen, rohr, stoff, zufall
from .strand import eisen, holz


def stein(ton=(0.8, 0.82, 0.78)):
    return stoff(ton, TEXTUREN + 'boden-stollen.webp', 0.7, relief=0.8, schmutz=(0.025, 0.04, 0.025), anteil=0.7)


def wachs():
    return stoff((0.62, 0.52, 0.34), rau=0.45, relief=0.3, haut=0.4, schmutz=(0.2, 0.13, 0.07))


def kreuze():
    random.seed(9)
    s, h = stein(), holz((0.5, 0.45, 0.4))
    for x, y, g, n in ((-0.5, 0.2, 1.25, 0.16), (0.3, 0.5, 0.95, -0.2), (0.35, -0.35, 0.75, 0.25)):
        kasten((x, y, g / 2), (0.16, 0.1, g), s, (n * 0.6, n, 0.5), 0.02, 0.04)
        kasten((x + n * g * 0.2, y, g * 0.72), (0.5 * g + 0.1, 0.1, 0.14), s, (n * 0.6, n, 0.5), 0.02, 0.04)
    kasten((-0.35, -0.45, 0.1), (0.75, 0.42, 0.13), s, (0.1, -0.08, 0.3), 0.03, 0.05)
    rohr([(0.0, 0.0, 0), (0.06, 0.02, 0.6)], [0.035, 0.03], h)


def statue():
    """Kniende Gestalt ohne Kopf, die ihren eigenen Kopf in den Händen hält."""
    s = stein((0.75, 0.78, 0.76))
    kasten((0, 0, 0.18), (1.05, 1.05, 0.36), s, beule=0.05)
    o = drehkoerper([(0.46, 0.34), (0.38, 0.6), (0.29, 1.0), (0.24, 1.3), (0.31, 1.58), (0.27, 1.7), (0.11, 1.77), (0.09, 1.86), (0.01, 1.84)], s, teile=64)
    for v in o.data.vertices:
        a = math.atan2(v.co.y, v.co.x)
        f = 1 + 0.13 * math.sin(a * 10 + v.co.z * 2) * max(0, 1.5 - v.co.z)
        v.co.x *= f
        v.co.y *= f
    for t in (-1, 1):
        q = 0.707 * t
        rohr([(q * 0.3, q * 0.3, 1.6), (q * 0.55 + 0.08, q * 0.55 - 0.08, 1.25), (q * 0.36 + 0.3, q * 0.36 - 0.3, 1.13), (q * 0.12 + 0.42, q * 0.12 - 0.42, 1.12)], [0.11, 0.1, 0.075, 0.05], s)
    klumpen((0.42, -0.42, 1.31), (0.13, 0.14, 0.18), s, 0.06, 2.4, 3)
    klumpen((0.52, -0.52, 1.24), (0.05, 0.05, 0.05), s, 0.05)
    for t in (-1, 1):
        klumpen((0.5 + t * 0.045, -0.5 + t * 0.045, 1.34), (0.03, 0.03, 0.025), stoff((0.005, 0.005, 0.005), anteil=0), 0, fein=2)


def _kerze(x, y, z, h, r, w, f):
    rohr([(x, y, z), (x + zufall(-0.02, 0.02), y, z + h * 0.6), (x + zufall(-0.03, 0.03), y, z + h)], [r * 1.25, r, r * 0.95], w, 4)
    for _ in range(4):
        a = zufall(0, math.tau)
        rohr([(x + math.cos(a) * r, y + math.sin(a) * r, z + h * zufall(0.8, 1)), (x + math.cos(a) * r * 1.1, y + math.sin(a) * r * 1.1, z + h * zufall(0.2, 0.6))], [r * 0.25, r * 0.35], w, 2)
    drehkoerper([(0.004, -0.02), (0.022, 0.02), (0.016, 0.06), (0.002, 0.12)], f, (x, y, z + h + 0.03), 12)


def flamme():
    return stoff((1, 0.62, 0.2), glut=16, anteil=0)


def kerzen(samen=2, anzahl=17):
    random.seed(samen)
    w, f = wachs(), flamme()
    klumpen((0, 0, 0.0), (0.55, 0.5, 0.13), w, 0.35, 1.5, samen)
    for _ in range(anzahl):
        a, d = zufall(0, math.tau), zufall(0.02, 0.45)
        _kerze(math.cos(a) * d, math.sin(a) * d, 0.02, zufall(0.15, 0.75) * (1.2 - d), zufall(0.03, 0.055), w, f)


def glocke():
    """Gesprungene Riesenglocke, halb versunken."""
    b = stoff((0.2, 0.13, 0.055), rau=0.45, metall=0.8, relief=0.35, schmutz=(0.03, 0.09, 0.07), anteil=0.9, korn=9)
    o = drehkoerper([(0.92, -0.3), (1.0, -0.16), (0.9, 0.0), (0.76, 0.3), (0.66, 0.8), (0.6, 1.2), (0.48, 1.42), (0.2, 1.52), (0.01, 1.53)], b, (0, 0, 0.12), 80, (0.32, 0.42, 0))
    for v in o.data.vertices:
        if 0.02 < v.co.z < 0.16 or 1.0 < v.co.z < 1.1:
            v.co.x *= 1.035
            v.co.y *= 1.035
    rohr([(0.42, -0.02, 1.62), (0.66, -0.38, 1.86), (0.88, -0.3, 1.5)], [0.09, 0.08, 0.09], b)
    klumpen((0, 0, -0.2), (1.35, 1.3, 0.32), stoff((0.06, 0.065, 0.055), relief=1), 0.25, 1.6, 2)


def altar():
    random.seed(6)
    s, w, f = stein(), wachs(), flamme()
    blut = stoff((0.12, 0.006, 0.004), rau=0.2, nass=1, anteil=0.3)
    kasten((0, 0, 0.12), (1.5, 1.1, 0.24), s, beule=0.05)
    kasten((0, 0, 0.55), (1.0, 0.65, 0.75), s, beule=0.05)
    kasten((0, 0, 1.0), (1.4, 0.95, 0.17), s, beule=0.04)
    klumpen((0.08, -0.08, 1.09), (0.42, 0.28, 0.025), blut, 0.3, 2, 3)
    for x, y in ((0.3, -0.46), (0.12, -0.47), (0.42, -0.47)):
        rohr([(x, y, 1.08), (x, y - 0.03, 0.98), (x, y - 0.03, zufall(0.55, 0.8))], [0.035, 0.03, 0.02], blut)
    for x in (-0.55, -0.42, 0.52, 0.6):
        _kerze(x, zufall(-0.3, 0.3), 1.08, zufall(0.15, 0.4), 0.045, w, f)
    klumpen((-0.12, 0.02, 1.2), (0.1, 0.12, 0.12), stoff((0.5, 0.45, 0.33), rau=0.7), 0.06, 3, 2)


def leuchtfeuer():
    """Lampe des Leuchtturms: Kristall in einem Eisenkorb auf gemauertem Sockel."""
    s, e = stein(), eisen()
    glas = stoff((1, 0.62, 0.22), glut=2.2, anteil=0)
    drehkoerper([(1.15, 0), (1.12, 0.3), (0.95, 0.34), (0.8, 1.1), (0.95, 1.16), (0.95, 1.3), (0.02, 1.32)], s, teile=32)
    drehkoerper([(0.02, 1.4), (0.3, 1.5), (0.44, 1.95), (0.3, 2.4), (0.02, 2.5)], glas, teile=9)
    for k in range(8):
        a = k / 8 * math.tau
        rohr([(math.cos(a) * r, math.sin(a) * r, z) for r, z in ((0.55, 1.3), (0.62, 1.95), (0.5, 2.6), (0.1, 2.9))], [0.035] * 4, e, 2)
    for z, r in ((1.6, 0.6), (1.95, 0.62), (2.35, 0.57)):
        rohr([(math.cos(k / 16 * math.tau) * r, math.sin(k / 16 * math.tau) * r, z) for k in range(17)], [0.025] * 17, e, 2)
    drehkoerper([(0.7, 2.62), (0.45, 2.85), (0.12, 3.1), (0.02, 3.35)], e, teile=16)
    for k in range(3):
        a = k * 2.1 + 0.4
        kette((math.cos(a) * 0.9, math.sin(a) * 0.9, 1.2), (math.cos(a) * 1.6, math.sin(a) * 1.6, 0.03), e, 0.11, 0.12)
