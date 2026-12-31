# Modelle der Gruft: Wandfackel, Särge, Schutt, Gebeine, Pilze, Tropfsteine, Netze, Lager und Schatztruhe.
import math
import random

from mathutils import Vector

from .formen import TEXTUREN, drehkoerper, kasten, klumpen, rohr, stoff, zufall
from .kloster import _kerze, flamme, wachs
from .strand import eisen, holz


def mauerstein():
    return stoff((0.62, 0.58, 0.54), TEXTUREN + 'mauer-halle.webp', 0.8, relief=0.9, anteil=0.55)


def fels():
    return stoff((0.34, 0.3, 0.27), rau=0.95, relief=1, schmutz=(0.05, 0.042, 0.036), anteil=0.8, korn=9)


def bein():
    return stoff((0.46, 0.39, 0.27), rau=0.75, relief=0.35, schmutz=(0.09, 0.06, 0.035), anteil=0.85)


def _knochen(ort, m, lang=0.34, a=None, z=0.0):
    a = zufall(0, math.tau) if a is None else a
    v = Vector((math.cos(a), math.sin(a), z)) * lang / 2
    o = Vector(ort)
    rohr([o - v, o, o + v], [0.024, 0.017, 0.024], m, 2)
    for s in (-1, 1):
        q = v.cross(Vector((0, 0, 1))).normalized() * 0.02
        for t in (-1, 1):
            klumpen(o + v * s + q * t, (0.028, 0.028, 0.026), m, 0.05, fein=2)


def _schaedel(ort, m, blick=-math.pi / 4, g=1.0):
    o, v = Vector(ort), Vector((math.cos(blick), math.sin(blick), 0))
    q = Vector((-v.y, v.x, 0))
    klumpen(o + Vector((0, 0, 0.1 * g)), (0.1 * g, 0.1 * g, 0.095 * g), m, 0.05, 2)
    klumpen(o + v * 0.06 * g + Vector((0, 0, 0.035 * g)), (0.062 * g, 0.062 * g, 0.045 * g), m, 0.05, 3, 1, 3)
    loch = stoff((0.006, 0.005, 0.004), anteil=0)
    for s in (-1, 1):
        klumpen(o + v * 0.085 * g + q * 0.038 * g * s + Vector((0, 0, 0.09 * g)), (0.027 * g, 0.027 * g, 0.025 * g), loch, 0, fein=2)
    klumpen(o + v * 0.108 * g + Vector((0, 0, 0.055 * g)), (0.013 * g, 0.013 * g, 0.018 * g), loch, 0, fein=2)


def wandfackel():
    """Eisenhalter an der hinteren rechten Wand, die Flamme zeichnet das Spiel. Gespiegelt passt er an die linke."""
    e, h = eisen(), holz((0.4, 0.3, 0.22))
    kasten((0, -0.04, 0.95), (0.12, 0.05, 0.34), e, rund=0.01)
    rohr([(0, -0.05, 0.86), (0, -0.16, 0.84), (0, -0.2, 0.93)], [0.022] * 3, e, 2)
    rohr([(0, -0.12, 0.72), (0, -0.2, 0.98), (0, -0.26, 1.18)], [0.028, 0.034, 0.045], h, 3)
    for z, r in ((1.08, 0.07), (1.16, 0.085)):
        a = [(math.cos(k / 10 * math.tau) * r, -0.24 - (z - 1.08) * 0.2 + math.sin(k / 10 * math.tau) * r, z) for k in range(11)]
        rohr(a, [0.014] * 11, e, 2)
    klumpen((0, -0.265, 1.2), (0.06, 0.06, 0.06), stoff((1, 0.35, 0.06), glut=3, schmutz=(0.02, 0.01, 0.01), anteil=0.7), 0.3, 5)


def _kiste(m, lang=1.75, breit=0.66, hoch=0.42, dreh=0.0, ort=(0, 0, 0), kipp=0.0):
    c, s = math.cos(dreh), math.sin(dreh)

    def w(x, y, z):
        y, z = y * math.cos(kipp) - z * math.sin(kipp), y * math.sin(kipp) + z * math.cos(kipp)
        return ort[0] + x * c - y * s, ort[1] + x * s + y * c, ort[2] + z

    for y in (-breit / 2, breit / 2):
        kasten(w(0, y, hoch / 2), (lang, 0.09, hoch), m, (kipp, 0, dreh), 0.02, 0.03)
    for x in (-lang / 2, lang / 2):
        kasten(w(x, 0, hoch / 2), (0.09, breit, hoch), m, (kipp, 0, dreh), 0.02, 0.03)
    kasten(w(0, 0, 0.05), (lang, breit, 0.08), m, (kipp, 0, dreh), 0.02, 0.02)


def sarg():
    """Steinsarg, der Deckel zur Seite geschoben."""
    random.seed(4)
    s = mauerstein()
    kasten((0, 0, 0.06), (1.95, 0.88, 0.12), s, beule=0.04)
    _kiste(s, ort=(0, 0, 0.1), hoch=0.46)
    kasten((0, 0, 0.3), (1.6, 0.5, 0.1), stoff((0.01, 0.008, 0.007), anteil=0), beule=0.01)
    kasten((0.1, 0.2, 0.64), (1.86, 0.74, 0.12), s, (0.05, 0.02, 0.16), 0.03, 0.04)
    kasten((0.1, 0.2, 0.71), (1.2, 0.1, 0.05), s, (0.05, 0.02, 0.16), 0.02, 0.02)
    kasten((0.35, 0.24, 0.715), (0.1, 0.42, 0.05), s, (0.05, 0.02, 0.16), 0.02, 0.02)
    _knochen((-0.55, -0.3, 0.62), bein(), 0.4, 0.5, -0.5)


def sarg_gestuerzt():
    """Holzsarg, umgestürzt und aufgebrochen, die Gebeine liegen davor."""
    random.seed(8)
    h, b = holz((0.5, 0.4, 0.32)), bein()
    _kiste(h, 1.7, 0.6, 0.44, 0.35, (0, 0.2, 0.32), 1.35)
    for k in range(3):
        kasten((-0.55 + k * 0.42, -0.42 - zufall(0, 0.2), 0.05), (0.62, 0.17, 0.05), h, (0, zufall(-0.08, 0.08), zufall(-0.5, 0.8)), 0.01, 0.03)
    _schaedel((0.42, -0.5, 0), b, -1.0)
    for _ in range(7):
        _knochen((zufall(-0.6, 0.6), zufall(-0.75, -0.15), zufall(0.03, 0.1)), b, zufall(0.18, 0.4))
    for k in range(4):
        rohr([(0.15 + k * 0.07, -0.25, 0.03), (0.15 + k * 0.07, -0.34, 0.15), (0.17 + k * 0.07, -0.46, 0.04)], [0.013] * 3, b, 2)


def schutt(samen, weite=0.95, hoch=0.6, anzahl=34):
    """Schutthaufen aus Mauersteinen und Fels, hinten am höchsten."""
    random.seed(samen)
    s, f = mauerstein(), fels()
    klumpen((0, 0.12, 0), (weite * 0.85, weite * 0.65, hoch * 0.6), f, 0.35, 1.8, samen)
    for _ in range(anzahl):
        a, d = zufall(0, math.tau), random.random() ** 0.6
        x, y = math.cos(a) * d * weite, math.sin(a) * d * weite * 0.8
        z = hoch * max(0, 1 - d) * 0.75 + 0.04
        g = zufall(0.1, 0.25) * (1.15 - d * 0.5)
        if random.random() < 0.5:
            kasten((x, y, z), (g * 1.7, g * 1.1, g), s, (zufall(-0.6, 0.6), zufall(-0.6, 0.6), zufall(0, 3)), 0.02, 0.04)
        else:
            klumpen((x, y, z), (g, g * 0.85, g * 0.7), f, 0.3, 1.6, zufall(0, 40), 3, False)


def gebeine():
    """Flacher Haufen abgenagter Knochen."""
    random.seed(15)
    b = bein()
    for _ in range(30):
        a, d = zufall(0, math.tau), random.random() ** 0.7 * 0.62
        _knochen((math.cos(a) * d, math.sin(a) * d, 0.02 + (0.62 - d) * 0.2), b, zufall(0.16, 0.42), z=zufall(-0.25, 0.25))
    for x, y, z, r in ((0.1, -0.12, 0.13, -1.1), (-0.32, -0.3, 0.02, -0.3), (0.42, 0.1, 0.02, -0.9)):
        _schaedel((x, y, z), b, r)
    for k in range(5):
        x = -0.1 + k * 0.075
        rohr([(x, 0.12, 0.08), (x - 0.02, 0.0, 0.3), (x, -0.16, 0.12)], [0.014] * 3, b, 2)


def schaedelhaufen():
    """Aufgeschichtete Schädel, oben brennt eine Kerze."""
    random.seed(19)
    b = bein()
    for z, r, n in ((0, 0.4, 11), (0.13, 0.27, 8), (0.26, 0.14, 4)):
        for k in range(n):
            a = k / n * math.tau + z * 5
            _schaedel((math.cos(a) * r, math.sin(a) * r, z), b, a + zufall(-0.4, 0.4), zufall(0.92, 1.1))
    _schaedel((0, 0, 0.38), b, -0.8, 1.1)
    _kerze(0.0, 0.0, 0.56, 0.16, 0.035, wachs(), flamme())


def pilze():
    """Leuchtende Pilze: blasse Stiele, die Schirme glimmen von innen."""
    random.seed(26)
    stiel = stoff((0.3, 0.42, 0.38), rau=0.6, haut=0.5, glut=0.08)
    klumpen((0, 0, -0.03), (0.5, 0.42, 0.12), stoff((0.05, 0.055, 0.04), rau=1, relief=1), 0.4, 2, 3)
    for k in range(15):
        a, d = zufall(0, math.tau), random.random() ** 0.8 * 0.46
        x, y, h = math.cos(a) * d, math.sin(a) * d, zufall(0.12, 0.62) * (1.15 - d)
        nx, ny, r = x + zufall(-0.06, 0.06), y + zufall(-0.06, 0.06), h * zufall(0.24, 0.36) + 0.03
        rohr([(x, y, 0), (x, y, h * 0.6), (nx, ny, h)], [0.03 * h + 0.012, 0.02 * h + 0.01, 0.02 * h + 0.008], stiel, 3)
        hut = stoff((0.06, 0.5, 0.42), rau=0.35, glut=zufall(0.2, 0.55), schmutz=(0.01, 0.1, 0.14), anteil=0.95, korn=14, relief=0.3)
        drehkoerper([(0.01, 0.6 * r), (0.5 * r, 0.5 * r), (0.9 * r, 0.16 * r), (r, -0.1 * r), (0.85 * r, -0.06 * r), (0.1 * r, 0.12 * r)], hut, (nx, ny, h), 20, (zufall(-0.2, 0.2), zufall(-0.2, 0.2), 0))


def tropfstein(samen, hoch=1.5, anzahl=5):
    random.seed(samen)
    f = fels()
    for k in range(anzahl):
        a, d = zufall(0, math.tau), 0 if k == 0 else zufall(0.25, 0.55)
        h = hoch if k == 0 else hoch * zufall(0.2, 0.62)
        r = 0.1 + h * 0.11
        p = [(r * 1.35, -0.05), (r, h * 0.12), (r * 0.72, h * 0.3), (r * 0.6, h * 0.42), (r * 0.42, h * 0.62), (r * 0.27, h * 0.8), (0.025, h)]
        o = drehkoerper(p, f, (math.cos(a) * d, math.sin(a) * d, 0), 22, (zufall(-0.06, 0.06), zufall(-0.06, 0.06), 0))
        for v in o.data.vertices:
            w = 1 + 0.16 * math.sin(math.atan2(v.co.y, v.co.x) * 5 + v.co.z * 6) + zufall(-0.03, 0.03)
            q = 0.1 * h * math.sin(v.co.z / h * 2.6 + k * 2)  # leicht gebogen gewachsen
            v.co.x = v.co.x * w + q
            v.co.y = v.co.y * w - q * 0.6
    klumpen((0, 0, -0.05), (0.62, 0.55, 0.16), f, 0.4, 2, samen)


def netz():
    """Spinnweben in der hinteren Ecke zweier Wände."""
    random.seed(33)
    f = stoff((0.5, 0.5, 0.5), rau=0.9, anteil=0, glut=0.05)
    mitte = Vector((0.2, -0.2, 1.05))
    rand = [Vector(p) for p in ((0, -0.95, 1.5), (0, -0.7, 0.7), (0, -0.25, 0.3), (0.2, 0, 0.32), (0.75, 0, 0.62), (0.95, 0, 1.45), (0.4, 0, 1.68), (0, -0.35, 1.7))]
    for p in rand:
        rohr([mitte, mitte.lerp(p, 0.5) - Vector((0, 0, 0.03)), p], [0.004, 0.005, 0.007], f, 1)
    for ring in range(1, 9):
        t = ring / 9
        for k in range(len(rand)):
            if random.random() < 0.12:
                continue
            a, b = mitte.lerp(rand[k], t), mitte.lerp(rand[(k + 1) % len(rand)], t)
            rohr([a, (a + b) / 2 + (mitte - (a + b) / 2) * 0.14 - Vector((0, 0, 0.02)), b], [0.004] * 3, f, 1)
    for _ in range(5):
        p = random.choice(rand) * zufall(0.7, 0.95)
        rohr([p, p - Vector((0, 0, zufall(0.15, 0.4)))], [0.004, 0.002], f, 1)


def kerzenreihe():
    """Fünf heruntergebrannte Kerzen in ihrem Wachs."""
    random.seed(37)
    w, f = wachs(), flamme()
    for x, y, h in ((0, 0, 0.34), (0.17, -0.06, 0.18), (-0.15, 0.05, 0.24), (0.05, -0.2, 0.1), (-0.1, -0.16, 0.14)):
        klumpen((x, y, 0), (0.1, 0.09, 0.03), w, 0.3, 3, x)
        _kerze(x, y, 0.01, h, zufall(0.032, 0.045), w, f)


def urnen():
    random.seed(43)
    t = stoff((0.17, 0.12, 0.085), rau=0.8, relief=0.6, schmutz=(0.05, 0.045, 0.04), anteil=0.7)
    profil = [(0.02, 0), (0.12, 0.01), (0.2, 0.18), (0.19, 0.32), (0.09, 0.44), (0.12, 0.5), (0.08, 0.48), (0.07, 0.42)]
    for x, y, g in ((-0.3, 0.15, 1.15), (0.1, 0.3, 0.95), (0.05, -0.15, 0.8)):
        drehkoerper([(r * g, z * g) for r, z in profil], t, (x, y, 0), 28)
    drehkoerper([(r * 0.95, z * 0.95) for r, z in profil], t, (0.5, -0.05, 0.17), 28, (1.5, 0.1, 0.8))
    klumpen((0.68, -0.28, 0), (0.26, 0.2, 0.05), stoff((0.2, 0.19, 0.18), rau=1, relief=1), 0.4, 3)


def lagerfeuer():
    """Feuerstelle zwischen Steinen, die Flammen zeichnet das Spiel."""
    random.seed(47)
    f, h = fels(), holz((0.22, 0.16, 0.12))
    for k in range(9):
        a = k / 9 * math.tau
        klumpen((math.cos(a) * 0.42, math.sin(a) * 0.42, 0.05), (0.12, 0.1, 0.1), f, 0.3, 1.7, k * 3, 3)
    klumpen((0, 0, 0), (0.34, 0.34, 0.08), stoff((1, 0.2, 0.03), glut=3.5, schmutz=(0.015, 0.01, 0.01), anteil=0.95, korn=12), 0.4, 6)
    for k in range(6):
        a = k / 6 * math.tau + zufall(-0.2, 0.2)
        rohr([(math.cos(a) * 0.4, math.sin(a) * 0.4, 0.05), (math.cos(a) * 0.05, math.sin(a) * 0.05, 0.27)], [0.045, 0.03], h, 2)


def lagerstatt():
    """Schlafplatz aus Fellen, daneben ein Sack und eine abgenagte Keule."""
    random.seed(53)
    fell = stoff((0.13, 0.085, 0.055), rau=1, relief=1, schmutz=(0.04, 0.03, 0.022), korn=34)
    klumpen((0, 0, 0.03), (0.8, 0.46, 0.09), fell, 0.4, 2.2, 5)
    klumpen((-0.5, 0.1, 0.12), (0.26, 0.3, 0.12), fell, 0.3, 2.6, 9)
    sack = stoff((0.2, 0.15, 0.1), rau=1, relief=0.9, korn=22)
    klumpen((0.55, 0.42, 0.2), (0.22, 0.2, 0.26), sack, 0.15, 2, 3)
    klumpen((0.56, 0.42, 0.46), (0.07, 0.07, 0.08), sack, 0.3, 3)
    _knochen((0.25, -0.5, 0.04), bein(), 0.42, 0.4)


def _truhenkasten(h, e):
    kasten((0, 0, 0.22), (0.86, 0.52, 0.42), h, rund=0.02)
    for x in (-0.33, 0.33):
        kasten((x, 0, 0.22), (0.07, 0.55, 0.45), e, rund=0.01, beule=0.01)
    kasten((0, 0, 0.41), (0.89, 0.55, 0.05), e, rund=0.01, beule=0.01)


def _deckel(h, e, dreh):
    c, s = math.cos(dreh), math.sin(dreh)
    for k in range(7):
        a = math.pi * k / 6
        y, z = -0.26 + math.cos(a) * 0.24, 0.02 + math.sin(a) * 0.19  # um das Scharnier bei y = 0, z = 0
        ort = (0, 0.26 + y * c - z * s, 0.44 + y * s + z * c)
        kasten(ort, (0.86, 0.15, 0.05), h, (dreh + a - math.pi / 2, 0, 0), 0.012, 0.01)
        for x in (-0.33, 0.33):
            kasten((x, ort[1], ort[2] + 0.006), (0.08, 0.155, 0.065), e, (dreh + a - math.pi / 2, 0, 0), 0.012, 0.01)


def schatztruhe(offen=False):
    random.seed(59)
    h, e = holz((0.62, 0.42, 0.28)), eisen()
    _truhenkasten(h, e)
    _deckel(h, e, -1.75 if offen else 0)
    if offen:
        kasten((0, 0, 0.425), (0.74, 0.42, 0.03), stoff((0.008, 0.006, 0.005), anteil=0), beule=0)
        gold = stoff((0.75, 0.42, 0.08), rau=0.3, metall=1, relief=0.3, schmutz=(0.2, 0.1, 0.02), anteil=0.4)
        for _ in range(16):
            klumpen((zufall(-0.3, 0.3), zufall(-0.16, 0.16), 0.44), (0.035, 0.035, 0.012), gold, 0.02, fein=2)
    else:
        for z in (0.46, 0.51, 0.56, 0.6):  # Giebel unter dem gewölbten Deckel
            kasten((0, 0, z), (0.83, 0.5 * math.sqrt(max(0.05, 1 - ((z - 0.44) / 0.2) ** 2)), 0.06), h, rund=0.01, beule=0.005)
        kasten((0, -0.29, 0.4), (0.13, 0.05, 0.17), stoff((0.5, 0.33, 0.1), rau=0.4, metall=0.9), rund=0.015)
