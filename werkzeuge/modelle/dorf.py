# Modelle der Siedlung Pfahlheim: Langhaus, Marktstand, Esse, Truhe, Salzbrunnen, Fährboot, Fischgestell, Pfahl.
import math
import random

from mathutils import Vector

from .formen import drehkoerper, kasten, kette, klumpen, rohr, stoff, zufall
from .strand import eisen, holz, rumpf


def _salz():
    return stoff((0.62, 0.62, 0.58), rau=0.7, relief=0.9, schmutz=(0.2, 0.2, 0.18), anteil=0.5)


def _stroh():
    return stoff((0.12, 0.11, 0.075), rau=1, relief=1, korn=30)


def _licht(kraft=1.7):
    return stoff((1, 0.36, 0.07), glut=kraft, anteil=0)


def langhaus():
    """Versammlungshaus auf Pfählen, mit tiefem Strohdach, Vordach und Laterne."""
    random.seed(12)
    m, stroh, l = holz(), _stroh(), _licht()
    for x in (-1.3, -0.45, 0.45, 1.3):
        for y in (-0.75, 0.75):
            rohr([(x + zufall(-0.1, 0.1), y + zufall(-0.1, 0.1), -0.1), (x, y, 0.75)], [0.085, 0.07], m, 3)
    kasten((0, -0.15, 0.78), (3.1, 2.3, 0.1), m)
    kasten((0, 0, 1.4), (2.75, 1.4, 1.2), stoff((0.02, 0.02, 0.02)), rund=0.01, beule=0)
    for k in range(15):
        if k not in (7, 8):
            kasten((-1.33 + k * 0.19, -0.72, 1.4), (0.17, 0.06, 1.25 + zufall(-0.05, 0.05)), m, (0, zufall(-0.03, 0.03), 0), 0.015, 0.01)
    for k in range(8):
        kasten((1.38, -0.62 + k * 0.18, 1.4), (0.06, 0.16, 1.25), m, (zufall(-0.03, 0.03), 0, 0), 0.015, 0.01)
    kasten((0.095, -0.7, 1.3), (0.34, 0.03, 0.95), l, rund=0.005, beule=0)
    kasten((0.03, -0.75, 1.25), (0.2, 0.04, 0.9), stoff((0.05, 0.045, 0.04), rau=1), (0, 0, 0.15), 0.01, 0.03)
    for x in (-0.85, 0.9):
        kasten((x, -0.76, 1.5), (0.26, 0.03, 0.26), l, rund=0.005, beule=0)
        kasten((x, -0.78, 1.5), (0.03, 0.03, 0.28), m, rund=0.005, beule=0)
    kasten((1.42, 0.1, 1.5), (0.03, 0.24, 0.26), l, rund=0.005, beule=0)
    for s in (-1, 1):
        for k in range(17):
            kasten((-1.65 + k * 0.206, s * 0.52, 2.38 + zufall(-0.03, 0.03)), (0.22, 1.55, 0.11), stroh, (-s * 0.8, 0, zufall(-0.05, 0.05)), 0.03, 0.06)
    rohr([(-1.85, 0, 2.98), (0, 0, 2.9), (1.85, 0, 3.0)], [0.06] * 3, m)
    for x in (-1.75, 1.75):
        rohr([(x, -0.28, 2.65), (x, 0.05, 3.0), (x * 1.04, 0.3, 3.4)], [0.045, 0.04, 0.02], m, 2)
        rohr([(x, 0.28, 2.65), (x, -0.05, 3.0), (x * 1.04, -0.3, 3.4)], [0.045, 0.04, 0.02], m, 2)
    for k in range(5):
        kasten((0.1, -1.36 - k * 0.1, 0.68 - k * 0.16), (0.7, 0.1, 0.05), m)
    for x in (-0.55, 0.75):
        rohr([(x, -1.25, 0.75), (x, -1.25, 1.75)], [0.045, 0.035], m, 2)
    rohr([(-0.65, -1.25, 1.72), (0.85, -1.25, 1.76)], [0.035] * 2, m, 2)
    klumpen((-0.55, -1.32, 1.5), (0.07, 0.07, 0.1), _licht(4), 0.1, 3)
    for k in range(4):
        klumpen((-0.35 + k * 0.25, -1.27, 1.55), (0.035, 0.02, 0.13), stoff((0.2, 0.2, 0.19), nass=0.6), 0.15, 3, k, 3)


def marktstand():
    """Verkaufstisch der Heilerin: Kräuterbündel, Flaschen und ein zerschlissenes Sonnensegel."""
    random.seed(21)
    m = holz()
    tuch = stoff((0.17, 0.12, 0.085), rau=1, relief=0.7, schmutz=(0.05, 0.05, 0.04), anteil=0.8, korn=18)
    kraut = stoff((0.09, 0.12, 0.05), rau=1, relief=1)
    for x in (-0.85, 0.85):
        rohr([(x, 0.35, -0.05), (x, 0.36, 1.95)], [0.05, 0.04], m, 2)
        rohr([(x, -0.45, -0.05), (x, -0.44, 1.6)], [0.05, 0.04], m, 2)
    kasten((0, -0.1, 0.72), (1.75, 0.75, 0.07), m)
    kasten((0, -0.42, 0.4), (1.65, 0.05, 0.55), m)
    for k in range(9):
        kasten((-0.84 + k * 0.21, -0.05, 1.8 + 0.03 * math.sin(k * 2.1)), (0.22, 1.15, 0.025), tuch, (0.36, 0, 0), 0.01, 0.05)
        if k % 2:
            kasten((-0.84 + k * 0.21, -0.6, 1.5), (0.2, 0.02, 0.2 + zufall(0, 0.12)), tuch, rund=0.005, beule=0.04)
    farben = [(0.7, 0.05, 0.03), (0.06, 0.14, 0.7), (0.5, 0.38, 0.06), (0.1, 0.4, 0.2), (0.7, 0.05, 0.03), (0.06, 0.14, 0.7)]
    for k, f in enumerate(farben):
        glas = stoff(f, rau=0.12, relief=0, anteil=0, nass=1, glut=0.35)
        x = -0.72 + k * 0.17
        drehkoerper([(0, 0.76), (0.06, 0.77), (0.07, 0.83), (0.022, 0.9), (0.022, 0.96), (0, 0.97)], glas, (x, -0.28 + (k % 2) * 0.14, 0), 18)
    drehkoerper([(0.02, 0.76), (0.12, 0.77), (0.19, 0.88), (0.17, 0.88), (0.1, 0.8), (0, 0.8)], stoff((0.1, 0.09, 0.08)), (0.5, -0.2, 0), 24)
    klumpen((0.5, -0.2, 0.86), (0.13, 0.13, 0.05), kraut, 0.4, 4)
    for k in range(6):
        x = -0.65 + k * 0.26
        rohr([(x, -0.42, 1.52), (x, -0.42, 1.4)], [0.008] * 2, m, 1)
        klumpen((x, -0.42, 1.28), (0.05, 0.05, 0.13), kraut, 0.5, 5, k, 3)
    for x, y in ((-0.6, -0.72), (0.65, -0.75)):
        drehkoerper([(0.02, 0), (0.17, 0.01), (0.2, 0.2), (0.15, 0.3), (0.17, 0.32), (0.13, 0.3)], stoff((0.16, 0.13, 0.1), relief=0.8), (x, y, 0), 24)


def esse():
    """Offene Schmiede: gemauerte Glut mit Rauchfang, Amboss, Wassertrog und aufgehängte Klingen."""
    random.seed(31)
    stein, m, e = stoff((0.5, 0.5, 0.48), 'bilder/texturen/mauer-stollen.webp', 0.8, relief=0.9), holz(), eisen()
    kasten((-0.35, 0.35, 0.4), (1.2, 0.85, 0.8), stein, rund=0.05, beule=0.06)
    klumpen((-0.35, 0.2, 0.82), (0.42, 0.3, 0.1), stoff((1, 0.24, 0.03), glut=3.2, schmutz=(0.02, 0.01, 0.01), anteil=0.9), 0.4, 5)
    for x in (-0.88, 0.18):
        kasten((x, 0.55, 1.15), (0.14, 0.4, 0.8), stein, rund=0.03, beule=0.04)
    drehkoerper([(0.62, 1.5), (0.55, 1.62), (0.3, 2.05), (0.2, 2.6), (0.17, 2.6), (0.26, 2.0), (0.5, 1.6), (0.58, 1.5)], e, (-0.35, 0.45, 0), 4, (0, 0, math.pi / 4))
    drehkoerper([(0, 0), (0.24, 0.02), (0.22, 0.42), (0, 0.42)], m, (0.62, -0.35, 0), 20)
    kasten((0.62, -0.35, 0.5), (0.2, 0.16, 0.16), e, rund=0.03)
    kasten((0.62, -0.35, 0.63), (0.52, 0.2, 0.12), e, rund=0.03)
    drehkoerper([(0.09, 0), (0.06, 0.14), (0.0, 0.3)], e, (0.88, -0.35, 0.63), 16, (0, math.pi / 2, 0))
    rohr([(0.45, -0.4, 0.71), (0.8, -0.3, 0.72)], [0.018] * 2, stoff((1, 0.3, 0.05), glut=2.5, anteil=0.2), 2)
    kasten((-0.5, -0.45, 0.2), (0.75, 0.4, 0.36), m)
    kasten((-0.5, -0.45, 0.37), (0.62, 0.28, 0.03), stoff((0.01, 0.03, 0.035), rau=0.05, nass=1, relief=0.1), rund=0.01, beule=0)
    rohr([(0.45, 0.75, 0), (0.45, 0.75, 1.6)], [0.045] * 2, m, 2)
    rohr([(1.25, 0.65, 0), (1.25, 0.65, 1.55)], [0.045] * 2, m, 2)
    rohr([(0.4, 0.75, 1.5), (1.3, 0.65, 1.48)], [0.035] * 2, m, 2)
    blank = stoff((0.45, 0.46, 0.47), rau=0.35, metall=0.9, schmutz=(0.15, 0.07, 0.03), anteil=0.5)
    for k in range(4):
        x = 0.55 + k * 0.2
        kasten((x, 0.68, 1.08), (0.055, 0.015, 0.62), blank, (0, zufall(-0.06, 0.06), 0), 0.006, 0.004)
        kasten((x, 0.68, 1.37), (0.16, 0.03, 0.03), e, rund=0.008)


def truhe():
    """Schwere eisenbeschlagene Truhe mit gewölbtem Deckel und leuchtendem Siegel."""
    random.seed(41)
    m, e = holz((0.62, 0.5, 0.4)), eisen()
    kasten((0, 0, 0.27), (1.0, 0.62, 0.5), m)
    deckel = drehkoerper([(0, -0.5), (0.3, -0.5), (0.3, 0.5), (0, 0.5)], m, (0, 0, 0.52), 40, (0, math.pi / 2, 0))
    deckel.scale = (0.75, 1, 1)
    for k in range(1, 7):
        a = k / 7 * math.pi
        rohr([(-0.51, math.cos(a) * 0.3, 0.52 + math.sin(a) * 0.225), (0.51, math.cos(a) * 0.3, 0.52 + math.sin(a) * 0.225)], [0.012] * 2, stoff((0.01, 0.01, 0.01)), 1)
    for x in (-0.46, -0.18, 0.18, 0.46):
        kasten((x, -0.32, 0.27), (0.08, 0.035, 0.54), e, rund=0.01)
        rohr([(x, math.cos(a) * 0.32, 0.53 + math.sin(a) * 0.25) for a in (0, 0.6, 1.2, 1.9, 2.5, math.pi)], [0.035] * 6, e, 2)
    for z in (0.05, 0.5):
        kasten((0, -0.325, z), (1.04, 0.035, 0.07), e, rund=0.01)
    for s in (-1, 1):
        rohr([(s * 0.53, -0.14, 0.4), (s * 0.62, 0, 0.3), (s * 0.53, 0.14, 0.4)], [0.022] * 3, e, 2)
    kasten((0, -0.36, 0.47), (0.2, 0.05, 0.24), e, rund=0.02)
    klumpen((0, -0.385, 0.47), (0.045, 0.02, 0.055), _licht(3), 0.1, 3)


def salzbrunnen():
    """Der versalzene Dorfbrunnen: Aus dem Schacht wachsen Kristalle über den Rand."""
    random.seed(51)
    stein, m, s = stoff((0.55, 0.56, 0.54), 'bilder/texturen/mauer-halle.webp', 0.8, relief=0.9), holz(), _salz()
    for reihe in range(3):
        for k in range(12):
            a = (k + reihe * 0.5) / 12 * math.tau
            kasten((math.cos(a) * 0.68, math.sin(a) * 0.68, 0.12 + reihe * 0.23), (0.22, 0.34, 0.215), stein, (0, 0, a), 0.03, 0.04)
    drehkoerper([(0, 0.55), (0.6, 0.55)], stoff((0.55, 0.6, 0.58), rau=0.3, nass=0.6, relief=0.8), teile=32)
    for x in (-0.72, 0.72):
        rohr([(x, 0, 0), (x * 1.02, 0, 1.9)], [0.07, 0.055], m, 3)
    rohr([(-0.9, 0, 1.55), (0.9, 0, 1.57)], [0.06] * 2, m, 3)
    kette((0.05, 0, 1.52), (0.05, 0, 1.0), eisen(), 0.05)
    drehkoerper([(0.02, 0.72), (0.12, 0.72), (0.16, 0.98), (0.14, 0.98), (0.1, 0.76)], m, (0.05, 0, 0), 20)
    for v in (-1, 1):
        for k in range(6):
            kasten((-0.85 + k * 0.34, v * 0.3, 2.06), (0.35, 0.72, 0.05), m, (-v * 0.62, 0, zufall(-0.04, 0.04)), 0.015, 0.02)
    for k in range(34):
        a, r = zufall(-2.6, 0.9), zufall(0.62, 0.95)
        hoch = zufall(0.08, 0.34) * (1.3 - abs(r - 0.7))
        z = 0.66 if r < 0.8 else 0
        o = Vector((math.cos(a) * r, math.sin(a) * r, z))
        rohr([o, o + Vector((zufall(-0.05, 0.1), zufall(-0.1, 0.05), hoch * 0.6)), o + Vector((zufall(-0.1, 0.14), zufall(-0.14, 0.06), hoch))], [0.06, 0.045, 0.006], s, 1)
    for k in range(7):
        a = zufall(-2.2, 0.6)
        klumpen((math.cos(a) * 0.86, math.sin(a) * 0.86, 0.05), (zufall(0.12, 0.26), zufall(0.12, 0.2), 0.1), s, 0.35, 3, k, 3)


def faehrboot():
    """Fährboot, heil, mit Stange und Laterne am Bug."""
    rumpf(14, 3.4, 0.62, 0.62, -0.4, 0.0, math.pi / 2, sand=False)
    m, e = holz(), eisen()
    kasten((-0.5, 0, 0.42), (0.22, 0.95, 0.05), m)
    kasten((0.55, 0, 0.42), (0.22, 0.95, 0.05), m)
    rohr([(-1.6, 0.35, 0.4), (0, 0.12, 0.62), (1.5, -0.3, 0.75)], [0.03, 0.03, 0.025], m, 2)
    rohr([(-1.75, 0, 0.7), (-1.78, 0, 1.35), (-1.98, 0, 1.45)], [0.035, 0.03, 0.02], m, 2)
    kette((-1.98, 0, 1.43), (-1.98, 0, 1.3), e, 0.04)
    klumpen((-1.98, 0, 1.18), (0.06, 0.06, 0.09), _licht(4), 0.1, 3)
    for k in range(6):
        a = k / 6 * math.tau
        rohr([(-1.98 + math.cos(a) * 0.085, math.sin(a) * 0.085, z) for z in (1.3, 1.18, 1.06)], [0.009] * 3, e, 1)


def fischgestell():
    """Trockengestell mit aufgereihten Fischen und einem Netz."""
    random.seed(61)
    m = holz()
    fisch = stoff((0.24, 0.25, 0.24), rau=0.35, nass=0.7, relief=0.6, korn=22, schmutz=(0.1, 0.08, 0.05))
    netz = stoff((0.12, 0.11, 0.08), rau=1)
    for x in (-0.95, 0.95):
        rohr([(x, -0.35, -0.05), (x, 0.03, 1.6)], [0.05, 0.04], m, 2)
        rohr([(x, 0.35, -0.05), (x, -0.03, 1.6)], [0.05, 0.04], m, 2)
    for z, y in ((1.5, 0), (0.95, -0.17)):
        rohr([(-1.15, y, z), (0, y, z - 0.04), (1.15, y, z + 0.02)], [0.033] * 3, m, 2)
        for k in range(9):
            x = -0.8 + k * 0.2
            lang = zufall(0.14, 0.2)
            klumpen((x, y - 0.03, z - 0.08 - lang), (0.045, 0.028, lang), fisch, 0.1, 4, k, 3)
            kasten((x, y - 0.03, z - 0.1 - lang * 2), (0.09, 0.012, 0.07), fisch, (0, 0.6, 0), 0.004, 0)
    for k in range(9):
        x = 0.35 + k * 0.08
        rohr([(x, 0.05, 1.5), (x + 0.03, 0.32, 0.7), (x + zufall(-0.1, 0.1), 0.42, 0.02)], [0.009] * 3, netz, 1)
    for k in range(6):
        z = 0.25 + k * 0.2
        rohr([(0.3, 0.38 - k * 0.05, z), (0.7, 0.42 - k * 0.05, z - 0.06), (1.05, 0.38 - k * 0.05, z)], [0.009] * 3, netz, 1)


def pfahl():
    """Bemooste Poller mit Tau, stehen am Rand der Stege."""
    random.seed(71)
    m, tau = holz(), stoff((0.16, 0.13, 0.08), rau=1, relief=0.8, korn=30)
    for x, y, h in ((0, 0, 0.75), (0.2, 0.15, 0.5)):
        rohr([(x, y, -0.55), (x + 0.02, y, 0.2), (x, y, h)], [0.1, 0.095, 0.085], m, 4)
    for k in range(3):
        drehkoerper([(0.1, 0), (0.125, 0.025), (0.1, 0.05)], tau, (0.01, 0, 0.42 + k * 0.05), 24, (0.06 * k, 0.08, 0))
    rohr([(0.1, -0.05, 0.45), (0.2, -0.2, 0.1), (0.15, -0.3, -0.35)], [0.025] * 3, tau, 2)


def lichtleine():
    """Zwei Pfosten, dazwischen ein Seil mit kleinen Öllampen."""
    random.seed(71)
    m, seil = holz(), stoff((0.16, 0.12, 0.08), rau=1)
    for x in (-1.15, 1.15):
        rohr([(x, 0, -0.1), (x + 0.03, 0, 0.9), (x * 0.97, 0, 1.75)], [0.06, 0.05, 0.045], m, 3)
    punkte = [Vector((-1.12 + 2.24 * k / 8, 0, 1.68 - 0.36 * (1 - ((k - 4) / 4) ** 2))) for k in range(9)]
    rohr(punkte, [0.013] * 9, seil, 2)
    for k in (1, 3, 5, 7):
        p = punkte[k] - Vector((0, 0, 0.14))
        rohr([punkte[k], p], [0.007] * 2, seil, 1)
        klumpen(p - Vector((0, 0, 0.05)), (0.055, 0.055, 0.075), _licht(4.5), 0.05, 3, k, 3)
        drehkoerper([(0.01, 0.06), (0.07, 0.01), (0.065, 0)], eisen(), tuple(p), 12)


def windlicht():
    """Laterne, die einfach auf den Bohlen steht."""
    e = eisen()
    drehkoerper([(0.02, 0), (0.15, 0.01), (0.15, 0.05), (0.02, 0.06)], e, teile=16)
    klumpen((0, 0, 0.19), (0.075, 0.075, 0.11), _licht(4), 0.08, 3)
    drehkoerper([(0.16, 0.34), (0.11, 0.41), (0.03, 0.47), (0.02, 0.5)], e, teile=16)
    for k in range(6):
        a = k / 6 * math.tau
        rohr([(math.cos(a) * 0.13, math.sin(a) * 0.13, z) for z in (0.04, 0.2, 0.35)], [0.012] * 3, e, 1)
    rohr([(math.cos(a) * 0.09, 0, 0.5 + math.sin(a) * 0.09) for a in (k / 8 * math.pi for k in range(9))], [0.01] * 9, e, 1)


def algen():
    """Treibender Teppich aus Tang und kleinen Schwimmblättern."""
    random.seed(73)
    for k in range(38):
        a, d = zufall(0, math.tau), random.random() ** 0.6 * 0.95
        f = stoff((zufall(0.03, 0.06), zufall(0.07, 0.11), zufall(0.03, 0.05)), rau=0.4, nass=0.6, relief=0.4)
        r = zufall(0.07, 0.17)
        klumpen((math.cos(a) * d, math.sin(a) * d * 0.7, 0), (r, r * 0.9, 0.012), f, 0.12, 2, k, 3)


def treibgut():
    """Zerbrochene Bohlen und ein Fass, halb im Wasser."""
    random.seed(79)
    m = holz()
    for k in range(4):
        kasten((zufall(-0.4, 0.4), -0.3 + k * 0.22, 0.02), (zufall(0.8, 1.4), 0.17, 0.05), m, (0, zufall(-0.05, 0.05), zufall(-0.35, 0.5)), 0.01, 0.03)
    drehkoerper([(0.02, -0.35), (0.2, -0.34), (0.25, 0), (0.2, 0.34), (0.02, 0.35)], m, (0.35, 0.4, 0.03), 20, (0.2, 1.5, 0.5))
