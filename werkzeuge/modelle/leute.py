# Modelle der Bewohner von Pfahlheim: Heilerin, Schmied und Fährmann. Sie blicken nach -y.
import math
import random

from mathutils import Vector

from .formen import drehkoerper, kasten, kette, klumpen, rohr, stoff
from .strand import eisen, holz


def _haut(ton=(0.42, 0.27, 0.2)):
    return stoff(ton, rau=0.55, relief=0.25, haut=0.12, schmutz=(0.16, 0.09, 0.07), anteil=0.5, korn=14)


def _tuch(farbe, korn=22):
    return stoff(farbe, rau=1, relief=0.55, schmutz=tuple(c * 0.35 for c in farbe), anteil=0.75, korn=korn)


def _gewand(profil, m, falten=9, tief=0.1, taille=1.0, flach=0.78):
    """Stoffkörper aus einem Profil: unten faltig, oben glatt, von vorn breiter als von der Seite."""
    o = drehkoerper(profil, m, teile=96)
    for v in o.data.vertices:
        a = math.atan2(v.co.y, v.co.x)
        unten = max(0, taille - v.co.z)
        f = 1 + tief * unten * (math.sin(a * falten + v.co.z * 2) + 0.5 * math.sin(a * falten * 1.7 + 1))
        v.co.x, v.co.y = v.co.x * f, v.co.y * f * flach
    return o


def _kopf(z, haut, y=-0.03, bart=None, haar=None):
    dunkel = stoff((0.012, 0.01, 0.009), anteil=0, rau=0.2)
    klumpen((0, y, z), (0.098, 0.112, 0.135), haut, 0.03, 3)
    klumpen((0, y - 0.045, z - 0.075), (0.066, 0.066, 0.055), haut, 0.03, 3)
    rohr([(0, y - 0.1, z + 0.03), (0, y - 0.128, z - 0.01), (0, y - 0.138, z - 0.032)], [0.014, 0.018, 0.022], haut, 3)
    for s in (-1, 1):
        klumpen((s * 0.04, y - 0.099, z + 0.018), (0.02, 0.014, 0.012), dunkel, 0, fein=2)
        rohr([(s * 0.012, y - 0.112, z + 0.042), (s * 0.045, y - 0.113, z + 0.05), (s * 0.075, y - 0.088, z + 0.036)], [0.009, 0.013, 0.008], bart or haar or haut, 2)
        klumpen((s * 0.098, y + 0.01, z), (0.016, 0.028, 0.036), haut, 0.05, fein=2)
        klumpen((s * 0.05, y - 0.078, z - 0.025), (0.03, 0.03, 0.026), haut, 0.03, fein=3)
    rohr([(-0.03, y - 0.108, z - 0.065), (0, y - 0.115, z - 0.068), (0.03, y - 0.108, z - 0.065)], [0.006, 0.009, 0.006], stoff((0.2, 0.07, 0.06), anteil=0.2), 2)
    rohr([(0, 0.01, z - 0.28), (0, y, z - 0.08)], [0.075, 0.06], haut)


def _hand(ort, haut, richtung=(0, -0.05, -0.08)):
    r = Vector(richtung)
    klumpen(Vector(ort) + r * 0.3, (0.042, 0.042, 0.05), haut, 0.08, 4, fein=3)
    for k in range(4):
        a = Vector(ort) + Vector(((k - 1.5) * 0.021, 0, 0)) + r * 0.6
        rohr([a, a + r * 0.6, a + r * 0.95 + Vector((0, 0.02, 0))], [0.013, 0.012, 0.008], haut, 2)


def _arm(schulter, elle, hand, m, haut, dick=0.085, nackt=False):
    s, e, h = Vector(schulter), Vector(elle), Vector(hand)
    rohr([s, s.lerp(e, 0.5), e, e.lerp(h, 0.6)], [dick * 1.15, dick * 1.05, dick * 0.85, dick * (0.7 if nackt else 0.95)], m)
    klumpen(s, (dick * 1.2, dick * 1.15, dick * 1.2), m, 0.05, 3)
    klumpen(e, (dick * 0.95,) * 3, m, 0.05, 3)
    rohr([e, h], [dick * 0.62, dick * 0.45], haut)


def heilerin():
    """Alte Frau im Umhang mit Kapuze, Kräutergürtel und rauchender Schale."""
    random.seed(3)
    haut, kleid, mantel = _haut((0.4, 0.28, 0.22)), _tuch((0.13, 0.15, 0.11)), _tuch((0.2, 0.09, 0.06))
    grau, kraut, e = stoff((0.45, 0.44, 0.42), rau=0.8, relief=0.8, korn=40), stoff((0.09, 0.12, 0.05), rau=1, relief=1), eisen()
    _gewand([(0.34, 0.0), (0.31, 0.3), (0.25, 0.7), (0.19, 0.98), (0.21, 1.2), (0.2, 1.36), (0.08, 1.46)], kleid, 11, 0.09)
    schale = _gewand([(0.4, 0.12), (0.37, 0.5), (0.32, 0.9), (0.28, 1.2), (0.24, 1.38), (0.11, 1.5)], mantel, 7, 0.13, 1.2, 0.85)
    for v in schale.data.vertices:  # der Umhang öffnet sich vorn
        if v.co.y < 0:
            v.co.x += math.copysign(min(1, -v.co.y * 5) * 0.16 * (1.55 - v.co.z), v.co.x or 1)
            v.co.y *= 0.55
    _kopf(1.6, haut, haar=grau)
    haube = drehkoerper([(0.0, 0.2), (0.1, 0.175), (0.15, 0.06), (0.155, -0.05), (0.15, -0.16), (0.2, -0.25)], mantel, (0, 0.0, 1.61), 64)
    for v in haube.data.vertices:
        vorn = max(0, -v.co.y - 0.05)
        if vorn and v.co.z < 0.15:  # Öffnung für das Gesicht
            v.co.x += math.copysign(min(0.11, abs(v.co.x) + vorn) - abs(v.co.x), v.co.x or 1) if abs(v.co.x) < 0.11 else 0
            v.co.y = -0.05 - vorn * 0.55
    klumpen((0, -0.025, 1.675), (0.108, 0.105, 0.085), grau, 0.1, 5, 2)
    for s in (-1, 1):
        for k in range(3):
            rohr([(s * (0.07 + k * 0.012), -0.09, 1.68 - k * 0.02), (s * (0.115 + k * 0.01), -0.1, 1.55), (s * (0.09 + k * 0.03), -0.17, 1.32 - k * 0.05)], [0.016, 0.015, 0.006], grau, 2)
    _arm((-0.2, 0, 1.33), (-0.3, -0.14, 1.08), (-0.1, -0.36, 1.1), kleid, haut, 0.075)
    _arm((0.2, 0, 1.33), (0.3, -0.14, 1.08), (0.1, -0.36, 1.1), kleid, haut, 0.075)
    _hand((-0.09, -0.36, 1.1), haut, (0.05, -0.04, -0.01))
    _hand((0.09, -0.36, 1.1), haut, (-0.05, -0.04, -0.01))
    drehkoerper([(0.02, 1.08), (0.09, 1.09), (0.14, 1.17), (0.125, 1.17), (0.07, 1.12), (0, 1.12)], e, (0, -0.42, 0), 24)
    klumpen((0, -0.42, 1.15), (0.09, 0.09, 0.03), stoff((1, 0.35, 0.06), glut=2.2, schmutz=(0.03, 0.02, 0.01), anteil=0.8), 0.4, 5)
    rohr([(-0.2, -0.05, 0.98), (0, -0.2, 0.95), (0.2, -0.05, 0.98)], [0.022] * 3, stoff((0.09, 0.05, 0.03)), 2)
    for k in range(4):
        klumpen((-0.12 + k * 0.08, -0.2, 0.86), (0.028, 0.025, 0.08), kraut, 0.5, 5, k, 3)


def schmied():
    """Breiter Mann mit Lederschürze, bloßen Armen, grauem Bart und Hammer."""
    random.seed(5)
    haut, hemd, leder = _haut((0.4, 0.23, 0.16)), _tuch((0.12, 0.11, 0.1)), stoff((0.12, 0.062, 0.033), rau=0.6, relief=0.7, schmutz=(0.025, 0.018, 0.014), anteil=0.8, korn=16)
    bart, e, m = stoff((0.13, 0.1, 0.08), rau=0.9, relief=1, korn=40), eisen(), holz()
    for s in (-1, 1):
        rohr([(s * 0.13, 0.02, 0.85), (s * 0.17, -0.02, 0.45), (s * 0.18, 0, 0.1)], [0.125, 0.105, 0.09], _tuch((0.07, 0.065, 0.06)))
        klumpen((s * 0.19, -0.07, 0.06), (0.085, 0.16, 0.08), leder, 0.06, 3, s)
        rohr([(s * 0.18, 0, 0.1), (s * 0.18, 0, 0.32)], [0.105, 0.1], leder)
    _gewand([(0.22, 0.8), (0.26, 0.95), (0.29, 1.15), (0.31, 1.32), (0.23, 1.46), (0.09, 1.52)], hemd, 5, 0.03, 1.3, 0.72)
    schurz = _gewand([(0.3, 0.38), (0.27, 0.7), (0.275, 0.95), (0.3, 1.15), (0.3, 1.32)], leder, 5, 0.05, 1.0, 0.86)
    for v in schurz.data.vertices:
        if v.co.y > -0.02:  # hinten offen
            v.co.y = -0.02 - v.co.y * 0.05
    for s in (-1, 1):
        rohr([(s * 0.17, -0.22, 1.3), (s * 0.15, -0.08, 1.49), (s * 0.12, 0.12, 1.42)], [0.022] * 3, leder, 2)
    rohr([(-0.28, -0.03, 0.97), (0, -0.26, 0.93), (0.28, -0.03, 0.97)], [0.03] * 3, stoff((0.05, 0.03, 0.02)), 2)
    _kopf(1.64, haut, bart=bart)
    klumpen((0, -0.105, 1.53), (0.088, 0.062, 0.1), bart, 0.25, 5, 2)
    klumpen((0, -0.11, 1.43), (0.055, 0.045, 0.08), bart, 0.3, 5, 4)
    klumpen((0, 0.015, 1.7), (0.108, 0.115, 0.095), bart, 0.12, 5, 6)
    _arm((-0.29, 0, 1.38), (-0.42, -0.02, 1.08), (-0.34, -0.26, 0.98), haut, haut, 0.1, True)
    _arm((0.29, 0, 1.38), (0.44, -0.02, 1.08), (0.46, -0.24, 0.9), haut, haut, 0.1, True)
    for s, h in ((-1, (-0.36, -0.2, 1.0)), (1, (0.455, -0.19, 0.94))):
        rohr([Vector(h) + Vector((0, 0.1, -0.01)), Vector(h)], [0.075, 0.066], leder, 3)
    _hand((-0.34, -0.27, 0.98), haut, (0.01, -0.06, -0.05))
    _hand((0.46, -0.25, 0.89), haut, (0, -0.05, -0.05))
    rohr([(0.46, -0.2, 1.0), (0.5, -0.36, 0.3)], [0.022, 0.022], m, 3)
    kasten((0.5, -0.37, 0.27), (0.3, 0.13, 0.13), e, (0.2, 0, 0.5), rund=0.02)
    rohr([(-0.35, -0.3, 1.06), (-0.33, -0.36, 0.7), (-0.3, -0.42, 0.42)], [0.013] * 3, e, 2)
    klumpen((-0.3, -0.42, 0.4), (0.035, 0.035, 0.07), stoff((1, 0.28, 0.04), glut=3, anteil=0.2), 0.1, 3)


def faehrmann():
    """Hagerer Mann im Ölmantel, breiter Hut, hält Stange und Laterne."""
    random.seed(8)
    haut = _haut((0.36, 0.26, 0.21))
    oel = stoff((0.07, 0.085, 0.085), rau=0.35, relief=0.45, nass=0.35, schmutz=(0.03, 0.03, 0.025), anteil=0.7, korn=9)
    schal, m, e = _tuch((0.24, 0.17, 0.06)), holz(), eisen()
    grau = stoff((0.4, 0.4, 0.38), rau=0.9, relief=0.9, korn=40)
    for s in (-1, 1):
        rohr([(s * 0.1, 0, 0.5), (s * 0.13, 0, 0.1)], [0.085, 0.075], _tuch((0.05, 0.05, 0.05)))
        klumpen((s * 0.14, -0.06, 0.055), (0.07, 0.15, 0.07), stoff((0.05, 0.04, 0.03), nass=0.5), 0.06, 3, s)
    _gewand([(0.32, 0.2), (0.29, 0.5), (0.24, 0.85), (0.22, 1.1), (0.25, 1.32), (0.2, 1.46), (0.08, 1.52)], oel, 6, 0.1, 1.0)
    rohr([(0, -0.22, 1.4), (0.01, -0.235, 0.9), (0.02, -0.29, 0.25)], [0.012] * 3, stoff((0.02, 0.025, 0.025)), 1)
    for k in range(4):
        klumpen((0.05, -0.225 - k * 0.006, 1.25 - k * 0.17), (0.018, 0.012, 0.018), e, 0, fein=2)
    drehkoerper([(0.1, -0.05), (0.15, 0), (0.13, 0.05), (0.08, 0.07)], schal, (0, -0.02, 1.46), 32)
    rohr([(0.08, -0.14, 1.45), (0.1, -0.23, 1.3), (0.12, -0.25, 1.08)], [0.05, 0.045, 0.035], schal, 3)
    _kopf(1.66, haut, bart=grau)
    klumpen((0, -0.1, 1.57), (0.075, 0.05, 0.075), grau, 0.3, 5, 3)
    hut = drehkoerper([(0.0, 0.2), (0.07, 0.19), (0.105, 0.09), (0.115, 0.02), (0.225, -0.01), (0.23, -0.025), (0.11, -0.01)], stoff((0.055, 0.05, 0.045), rau=0.8, relief=0.6), (0, 0.025, 1.76), 64, (-0.3, 0, 0))
    for v in hut.data.vertices:
        r = math.hypot(v.co.x, v.co.y)
        if r > 0.18:
            v.co.z += 0.03 * math.sin(math.atan2(v.co.y, v.co.x) * 2 + 0.8)
    _arm((0.22, 0, 1.38), (0.36, -0.06, 1.16), (0.4, -0.28, 1.26), oel, haut, 0.075)
    _arm((-0.22, 0, 1.38), (-0.34, -0.06, 1.12), (-0.3, -0.3, 0.98), oel, haut, 0.075)
    _hand((0.4, -0.29, 1.27), haut, (0, -0.05, 0.03))
    _hand((-0.3, -0.31, 0.97), haut, (0, -0.04, -0.05))
    rohr([(0.44, -0.3, 0), (0.41, -0.33, 1.2), (0.43, -0.32, 2.3)], [0.024, 0.022, 0.018], m, 3)
    kette((-0.3, -0.35, 0.93), (-0.3, -0.35, 0.8), e, 0.04)
    drehkoerper([(0.02, 0.8), (0.08, 0.74), (0.085, 0.72)], e, (-0.3, -0.35, 0), 6)
    drehkoerper([(0.02, 0.5), (0.085, 0.5), (0.085, 0.53)], e, (-0.3, -0.35, 0), 6)
    klumpen((-0.3, -0.35, 0.62), (0.048, 0.048, 0.07), stoff((1, 0.42, 0.1), glut=4, anteil=0), 0.1, 3)
    for k in range(6):
        a = k / 6 * math.tau
        rohr([(-0.3 + math.cos(a) * 0.08, -0.35 + math.sin(a) * 0.08, z) for z in (0.73, 0.62, 0.52)], [0.008] * 3, e, 1)
