# Nimmt das gemalte Licht aus den Farben: den kalten Rand im Bild, danach Licht- und Schattenseite am Körper. Im Bogen kommt das Licht für jede Richtung neu dazu.
import numpy as np
from scipy import ndimage

from raster import normalen

GEWOHNT = 1.08
# Ab welchem Verhältnis von Blau zu Rot ein Ton als Randlicht gilt. Figuren in warmen Farben strenger, None: das Blau gehört zum Stoff
KALT = {
    'siegelbinder': 0.88,
    'netzfischer': 0.95,
    'brocken': 0.9,
    'salzbrecher': 0.92,
    'mutter-lauge': None,
    'hammer': 0.88,
    'kloeppel': 0.8,
    'tiefe': 0.88,
}


BLAUER_STOFF = ('sternenleser', 'gezeitenruferin')


def ohne_kaltes_licht(bild, name):
    """Für die Helden mit vier Ansichten: kühler Stahl bleibt, nur was deutlich blau leuchtet, wird neutral"""
    return bild if name.split('-')[0] in BLAUER_STOFF else ohne_randlicht(name, bild, 1.04)


def ohne_randlicht(name, bild, grenze=None):
    """Der Stoff bekommt dort den Farbton seiner Umgebung und wird etwas dunkler"""
    kalt = grenze or KALT.get(name, GEWOHNT)
    if kalt is None:
        return bild
    b = bild.copy()
    rot, _, blau, deckt = np.moveaxis(b, -1, 0)
    grenze = kalt * rot
    zu = ndimage.gaussian_filter(np.clip((blau - grenze) / (0.08 + 0.3 * blau), 0, 1), 1)
    hell = b[..., :3] @ np.array([0.35, 0.45, 0.2]) + 1e-3
    gilt = np.clip(1 - 1.6 * zu, 0, 1) * (deckt > 0.9) * np.clip(hell / 0.1, 0, 1)
    ton, summe = np.zeros_like(b[..., :3]), np.zeros_like(hell)
    for weit, anteil in ((4, 1.0), (12, 0.1), (40, 0.004)):
        summe += anteil * ndimage.gaussian_filter(gilt, weit)
        ton += anteil * np.stack([ndimage.gaussian_filter(gilt * b[..., a] / hell, weit) for a in range(3)], -1)
    ton /= np.maximum(summe, 1e-7)[..., None]
    zu = zu[..., None]
    b[..., :3] = b[..., :3] * (1 - zu) + (np.minimum(hell, 0.45) * 0.8)[..., None] * ton * zu
    return b.clip(0, 1)


def ohne_schattenseite(v, f, c, stark=0.75):
    """Der Maler ließ das Licht von links kommen. Wie hell ein Punkt nach Lage und Ausrichtung im Schnitt ist, wird abgezogen"""
    n = normalen(v, f)
    hell = np.log(c @ np.array([0.35, 0.45, 0.2]) + 0.04)
    quer = v[:, 0] - np.median(v[:, 0])
    quer = np.clip(quer / (np.abs(quer).max() * 0.6), -1, 1)
    m = np.stack([n[:, 0], quer, np.ones_like(quer)], 1)
    w = np.ones(len(v))
    for _ in range(6):  # Glut und schwarze Ritzen zählen kaum
        a = np.linalg.solve((m * w[:, None]).T @ m, (m * w[:, None]).T @ hell)
        w = 1 / (1 + ((hell - m @ a) / 0.5) ** 2)
    zug = -stark * (m[:, :2] @ a[:2])
    return (c * np.exp(np.clip(zug, -0.5, 0.9))[:, None]).clip(0, 1)
