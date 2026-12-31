# Eingänge und Ausgänge: Mäuler im Fels, abgestützte Stollen, Löcher in die Tiefe und gemauerte Gruftportale.
# Alle Öffnungen schauen im Bild nach links unten (-y). Hinein geht es nach +y, gespiegelt zeigt das Spiel sie nach rechts unten.
import math
import random

from mathutils import Vector, noise

from .felsen import aufgang, erdboden, fels, geroell, gestein, lampe, netz, quader, schneide, schwarz, stufen, tiefe, verschmilz
from .formen import TEXTUREN, kasten, klumpen, rohr, stoff, zufall
from .strand import eisen, holz

BREIT, HOCH = 0.78, 2.05  # halbe Breite und Höhe einer Öffnung, der Held misst etwa 2


def _rahmen(m, breit, hoch, y=-0.05, dick=0.4):
    """Kantige Blöcke links, rechts und über der Öffnung."""
    for seite in (-1, 1):
        for z, g in ((0.2, 1.2), (0.95, 0.95)):
            x = seite * (breit * (1.02 if z < 0.5 else 0.98) + dick * g * 0.7)
            fels((x, y + zufall(-0.12, 0.08), z), (dick * g, dick * g, dick * g * 1.35), m, zufall(0, 40))
    for x, z, g in ((-0.5, 0.0, 0.9), (0.3, 0.12, 1.15)):
        fels((x * breit / BREIT, y - 0.04, hoch + z), (dick * g * 1.5, dick * g, dick * g * 0.75), m, zufall(0, 40))


def maul(balken=False, samen=7):
    """Dunkles Loch in einem Felshügel, das man schon von Weitem sieht."""
    random.seed(samen)
    f = gestein()
    brocken = [fels((x, y, z), masse, f, samen + k * 3.7, 0.14, 24) for k, (x, y, z, masse) in enumerate((
        (0, 1.55, 0.4, (1.75, 1.6, 2.5)), (-1.55, 1.25, 0.2, (1.15, 1.2, 1.6)), (1.6, 1.4, 0.2, (1.2, 1.3, 1.75)),
        (-2.35, 1.0, 0.1, (0.8, 0.9, 0.95)), (2.45, 1.1, 0.1, (0.85, 0.95, 1.0)), (0.3, 1.9, 2.1, (1.0, 1.0, 0.95)), (-0.95, 0.75, 0.6, (0.75, 0.75, 1.55)), (0.95, 0.75, 0.6, (0.75, 0.75, 1.55)), (0, 0.8, 2.2, (1.2, 0.8, 0.6)),
    ))]
    huegel = verschmilz(brocken)
    schneide(huegel, BREIT, HOCH, 1.7, tiefe(gestein((0.6, 0.54, 0.48)), 1, -0.1, 0.55))
    _rahmen(f, BREIT + (0.2 if balken else 0), HOCH + (0.15 if balken else 0), 0.15)
    for x, y, g in ((-1.75, 0.0, 0.5), (1.55, 0.0, 0.55), (2.2, 0.35, 0.42), (-2.5, 0.35, 0.38)):
        fels((x, y, g * 0.45), (g * 1.1, g * 0.9, g), f, zufall(0, 40))
    geroell(f, [(-1.1, -0.6), (-1.55, -0.75), (1.05, -0.6), (1.4, -0.85), (2.0, -0.35), (-0.8, -0.95), (-2.3, -0.3)])
    if balken:
        _stuetzen()
    erdboden()


def _stuetzen():
    """Grob behauene Stempel und ein durchgebogener Sturz, mit Eisen geklammert."""
    h, e = holz((0.62, 0.48, 0.34)), eisen()
    for x, neigung in ((-0.72, 0.07), (0.76, -0.05)):
        rohr([(x, -0.27, -0.05), (x + neigung * 0.5, -0.25, 1.0), (x + neigung, -0.23, 2.02)], [0.13, 0.115, 0.12], h, 4)
    rohr([(-1.2, -0.27, 2.1), (0, -0.29, 2.03), (1.22, -0.25, 2.14)], [0.14, 0.13, 0.145], h, 4)
    rohr([(-0.68, -0.25, 1.45), (-0.3, -0.27, 2.0)], [0.07, 0.07], h, 3)
    rohr([(0.72, -0.25, 1.5), (0.36, -0.27, 2.0)], [0.07, 0.07], h, 3)
    for x in (-0.66, 0.72):
        kasten((x, -0.27, 2.0), (0.3, 0.3, 0.07), e, (0, 0.1, 0.05), 0.01, 0.01)
    for x in (-0.55, 0.1, 0.62):
        kasten((x, -0.1, 0.02), (0.62, 0.24, 0.06), h, (0, 0, zufall(-0.2, 0.2)), 0.02, 0.03)


def _schacht(loch, tief, m, rau=0.12, reihen=7):
    """Wände unter dem Rand der Öffnung, nach unten etwas enger."""
    n = len(loch)
    mitte = sum((Vector(p) for p in loch), Vector((0, 0))) / n
    ecken, flaechen = [], []
    for r in range(reihen + 1):
        t = r / reihen
        for k, p in enumerate(loch):
            q = mitte + (Vector(p) - mitte) * (1.03 - 0.12 * t + (noise.noise(Vector((k * 0.9, r * 0.8, 3))) * rau if r else 0))
            ecken.append((*q, 0.02 - tief * t))
    for r in range(reihen):
        for k in range(n):
            a, b = r * n + k, r * n + (k + 1) % n
            flaechen.append((a, b, b + n, a + n))
    return netz(ecken, flaechen, m)


def felsloch():
    """Loch im Höhlenboden, grob gehauene Stufen führen hinunter ins Schwarze."""
    random.seed(21)
    loch = []
    for k in range(30):
        a = k / 30 * math.tau
        r = 1 + noise.noise(Vector((math.cos(a) * 1.3, math.sin(a) * 1.3, 5))) * 0.3
        loch.append((math.cos(a) * 1.12 * r, 0.75 + math.sin(a) * 1.15 * r))
    f = gestein((0.88, 0.76, 0.66))
    tief = tiefe(gestein((0.78, 0.66, 0.56)), 2, -0.1, -1.0)
    _schacht(loch, 2.6, tief)
    stufen(tief, 7, 0.34, -0.17, 0.72, -0.3)
    netz([(-3, -2, -1.7), (3, -2, -1.7), (3, 4, -1.7), (-3, 4, -1.7)], [(0, 1, 2, 3)], schwarz())
    erdboden(loch)
    for k, (x, y) in enumerate(loch):
        vorn = y < 0.0 and abs(x) < 0.85
        if vorn or random.random() < 0.18:
            continue
        g = zufall(0.16, 0.3) * (1.35 if y > 1 else 0.9)
        fels((x * 1.1, 0.75 + (y - 0.75) * 1.1, g * 0.3), (g * 1.25, g, g * 0.9), f, zufall(0, 40))
    for x, y, g in ((-1.25, 1.55, 0.48), (0.35, 2.1, 0.55), (1.3, 1.5, 0.45), (-0.5, 2.05, 0.4)):
        fels((x, y, g * 0.4), (g * 1.1, g, g), f, zufall(0, 40))
    geroell(f, [(-1.4, -0.3), (1.35, -0.25), (1.6, 0.4), (-1.65, 0.6)], 0.07, 0.15)


def ausgang():
    """Helle Öffnung in der Höhlenwand, grobe Stufen führen hinauf ins Freie."""
    random.seed(31)
    f, tag = gestein((0.88, 0.76, 0.66)), (0.62, 0.8, 1.0)
    wand = verschmilz([fels((x, y, z), masse, f, 5 + k * 3.1, 0.14, 24) for k, (x, y, z, masse) in enumerate((
        (0, 1.2, 0.5, (1.45, 1.15, 1.95)), (-1.1, 1.0, 0.2, (0.8, 0.85, 1.35)), (1.15, 1.05, 0.2, (0.85, 0.9, 1.45)), (-0.9, 0.6, 0.5, (0.65, 0.6, 1.4)), (0.9, 0.6, 0.5, (0.65, 0.6, 1.4)), (0, 0.65, 2.0, (1.1, 0.65, 0.5)),
    ))])
    schneide(wand, BREIT, HOCH - 0.15, 1.6, tiefe(gestein((0.8, 0.74, 0.68)), 1, 0.1, 1.25, (tag, 1.5)))
    _rahmen(f, BREIT, HOCH - 0.15, 0.08, 0.34)
    aufgang(tiefe(gestein((0.95, 0.88, 0.8)), 1, 0.3, 1.5, (tag, 0.8)), 5, 0.32, 0.14, 0.72, -0.1, 0.05, True)
    lampe((-0.1, 1.2, 1.5), (0.2, -0.6, 0), tag, 45)
    geroell(f, [(-1.05, -0.45), (1.1, -0.5), (0.95, -0.75), (-1.35, -0.3)], 0.08, 0.18)
    erdboden()


def _bogen(m, breit, kaempfer, y=0.0, tief=0.42, steine=9, fuss=0.0):
    """Gemauerter Rundbogen auf zwei Pfeilern."""
    r = breit + 0.17
    for seite in (-1, 1):
        z, k = fuss, 0
        while z < kaempfer - 0.02:
            h = min(0.34, kaempfer - z)
            kasten((seite * (r + (0.03 if k % 2 else -0.01)), y, z + h / 2), (0.38 + 0.06 * (k % 2), tief, h * 0.97), m, (0, 0, 0), 0.025, 0.025)
            z, k = z + h, k + 1
        kasten((seite * r, y - 0.02, kaempfer + 0.05), (0.52, tief + 0.1, 0.12), m, rund=0.02, beule=0.02)
    for k in range(steine):
        a = math.pi * (k + 0.5) / steine
        gross = 1.22 if k == steine // 2 else 1
        kasten((math.cos(a) * r, y - (0.05 if gross > 1 else 0), kaempfer + 0.1 + math.sin(a) * r), (0.36 * gross, tief, math.pi * r / steine * 0.97), m, (0, -a, 0), 0.025, 0.025)


def _mauerwerk(m, breit, hoch, y, tief, oeffnung, kaempfer):
    """Quaderreihen um den Bogen herum, oben in Stufen abgebrochen."""
    dunkel, r = stoff((0.06, 0.055, 0.045), rau=1, relief=1), oeffnung + 0.3
    for seite in (-1, 1):
        kasten((seite * (r + breit) / 2, y + 0.05, kaempfer * 0.6), (breit - r, tief * 0.8, kaempfer * 1.2), dunkel, rund=0.02)
    kasten((0, y + 0.05, kaempfer + r + (hoch - kaempfer - r) / 2 - 0.05), (breit * 1.1, tief * 0.8, max(0.1, hoch - kaempfer - r - 0.1)), dunkel, rund=0.02)
    z, reihe = 0.0, 0
    while z < hoch:
        h = zufall(0.27, 0.33)
        for seite in (-1, 1):
            innen = r - 0.05 if z + h / 2 < kaempfer else math.sqrt(max(0, (r + 0.02) ** 2 - (z + h * 0.6 - kaempfer) ** 2))
            aussen = breit * min(1, 1.55 - z / hoch) + (0.12 if reihe % 2 else 0)
            x = innen
            while x < aussen - 0.1:
                b = min(zufall(0.38, 0.6), aussen - x)
                masse = (b * 0.97, tief + zufall(-0.03, 0.05), h * 0.97)
                kasten((seite * (x + b / 2), y, z + h / 2), masse, m, (0, 0, zufall(-0.02, 0.02)), 0.03, 0.025)
                x += b
        z, reihe = z + h, reihe + 1


def gruftportal():
    """Gemauerter Abgang: Treppe zwischen Brüstungen hinunter zu einem Rundbogen, dahinter Schwarz."""
    random.seed(41)
    q, innen = quader(), tiefe(quader((0.8, 0.77, 0.72)), 2, -0.1, -0.95)
    lang, b = 1.75, 0.72
    netz([(-b, 0, 0), (-b, lang + 0.3, 0), (-b, lang + 0.3, -1.2), (-b, 0, -1.2)], [(0, 1, 2, 3)], innen)
    netz([(b, 0, 0), (b, lang + 0.3, 0), (b, lang + 0.3, -1.2), (b, 0, -1.2)], [(0, 1, 2, 3)], innen)
    stufen(innen, 6, lang / 5, -0.17, b, 0, wirr=0.012, roh=False)
    erdboden([(-b, 0), (b, 0), (b, lang + 1), (-b, lang + 1)])
    for seite in (-1, 1):
        for k in range(4):
            kasten((seite * (b + 0.15), 0.16 + k * 0.44, 0.13 + k * 0.02), (0.3, 0.42, 0.28 + k * 0.04), q, (0, 0, zufall(-0.03, 0.03)), 0.03, 0.03)
        kasten((seite * (b + 0.15), -0.14, 0.26), (0.42, 0.42, 0.54), q, rund=0.04, beule=0.03)
        kasten((seite * (b + 0.15), -0.14, 0.58), (0.5, 0.5, 0.1), q, rund=0.03, beule=0.02)
    _bogen(q, b, 0.85, lang)
    _mauerwerk(q, 1.7, 2.2, lang + 0.08, 0.4, b, 0.85)
    netz([(-0.85, lang + 0.2, -1.5), (0.85, lang + 0.2, -1.5), (0.85, lang + 0.2, 1.65), (-0.85, lang + 0.2, 1.65)], [(0, 1, 2, 3)], schwarz())
    erde = stoff((0.6, 0.55, 0.45), TEXTUREN + 'boden-wald.webp', 0.4, rau=1, relief=1, schmutz=(0.03, 0.035, 0.02), anteil=0.7)
    klumpen((0, lang + 1.35, -0.1), (2.0, 0.95, 1.95), erde, 0.25, 1.2, 6, 5)
    kasten((0, lang - 0.2, 1.98), (0.12, 0.08, 0.42), eisen(), rund=0.01, beule=0)
    kasten((0, lang - 0.2, 2.05), (0.32, 0.08, 0.1), eisen(), rund=0.01, beule=0)
    geroell(q, [(-1.25, -0.35), (1.3, 0.1), (1.5, 0.9), (-1.45, 0.7)], 0.08, 0.17)


def gruftaufgang():
    """Rundbogen in der Mauer, dahinter saubere Stufen hinauf ins Licht."""
    random.seed(43)
    q, b, tag = quader(), 0.74, (0.66, 0.82, 1.0)
    _bogen(q, b, 1.05, 0.0)
    _mauerwerk(q, 1.5, 2.2, 0.08, 0.4, b, 1.05)
    hell = tiefe(quader(), 1, 0.1, 1.2, (tag, 1.5))
    netz([(-b, 0, 0), (-b, 1.55, 0), (-b, 1.55, 0.7), (-b, 0, 2.0)], [(0, 1, 2, 3)], hell)
    netz([(-b, 1.5, 0), (-0.5, 1.5, 0), (-0.5, 1.5, 0.75), (-b, 1.5, 0.75)], [(0, 1, 2, 3)], hell)
    aufgang(tiefe(quader(), 1, 0.3, 1.5, (tag, 0.8)), 5, 0.3, 0.14, b, -0.12, 0.008, False)
    lampe((-0.1, 1.1, 1.4), (0.2, -0.6, 0), tag, 45)


def felsgruppe(samen, g=1.0):
    """Ein paar Brocken, wie sie in Höhlen herumliegen."""
    random.seed(samen)
    f = gestein((0.88, 0.76, 0.66))
    fels((0, 0.1, 0.35 * g), (0.62 * g, 0.55 * g, 0.62 * g), f, samen + 1.5)
    fels((0.62 * g, 0.2, 0.15 * g), (0.38 * g, 0.36 * g, 0.36 * g), f, samen + 5.5)
    fels((-0.5 * g, -0.25, 0.12 * g), (0.34 * g, 0.3 * g, 0.28 * g), f, samen + 9.5)
    geroell(f, [(0.25, -0.6 * g), (-0.9 * g, 0.15), (0.95 * g, -0.3)], 0.07, 0.13)
