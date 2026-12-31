# Verbiegt die Ebenen einer Figur: Glieder entlang ihrer Knochen, Rumpf und Gewand als weiches Tuch.
import numpy as np
from scipy import ndimage


def hole(bild, x, y):
    return np.stack([ndimage.map_coordinates(bild[..., k], [y, x], order=1, mode='constant') for k in range(4)], -1)


FEIN = 3  # so viele Farbtupfer je Bildpunkt und Richtung, damit gestreckte Glieder dicht bleiben


def _anteile(x, y, alt, dick):
    """Wie stark jeder Knochen einen Punkt mitnimmt: am Gelenk geht es weich von einem zum nächsten über."""
    n = len(alt) - 1
    ab = [np.ones_like(x)]
    for j in range(1, n):
        r = [(alt[k + 1] - alt[k]) / max(1, np.hypot(*(alt[k + 1] - alt[k]))) for k in (j - 1, j)]
        d = (r[0] + r[1]) / max(0.3, np.hypot(*(r[0] + r[1])))
        t = np.clip(((x - alt[j][0]) * d[0] + (y - alt[j][1]) * d[1]) / (dick[j] * 1.1) + 0.5, 0, 1)
        ab.append(ab[-1] * t * t * (3 - 2 * t))
    ab.append(np.zeros_like(x))
    return [ab[i] - ab[i + 1] for i in range(n)]


def glied(bild, form, versatz, alt, neu, dick):
    """Zieht eine Gliederkette von den Gelenken alt auf die Gelenke neu und gibt ein Bild der Größe form zurück."""
    alt, neu = np.asarray(alt, float), np.asarray(neu, float)
    iy, ix = np.nonzero(ndimage.binary_dilation(bild[..., 3] > 0.01, iterations=2))
    s = (np.arange(FEIN) + 0.5) / FEIN - 0.5
    x = (ix[:, None, None] + s[None, None, :] + np.zeros((1, FEIN, 1))).ravel()
    y = (iy[:, None, None] + s[None, :, None] + np.zeros((1, 1, FEIN))).ravel()
    zx, zy = np.zeros_like(x), np.zeros_like(y)
    for i, w in enumerate(_anteile(x, y, alt, dick)):
        la, lb = max(1, np.hypot(*(alt[i + 1] - alt[i]))), max(1, np.hypot(*(neu[i + 1] - neu[i])))
        ea, eb = (alt[i + 1] - alt[i]) / la, (neu[i + 1] - neu[i]) / lb
        # Entlang des Knochens gestreckt, quer dazu bleibt die Dicke. Über die Enden hinaus nicht strecken.
        laengs = (x - alt[i][0]) * ea[0] + (y - alt[i][1]) * ea[1]
        quer = -(x - alt[i][0]) * ea[1] + (y - alt[i][1]) * ea[0]
        innen = np.clip(laengs, 0, la)
        laengs = innen * lb / la + (laengs - innen)
        zx += w * (neu[i][0] + laengs * eb[0] - quer * eb[1])
        zy += w * (neu[i][1] + laengs * eb[1] + quer * eb[0])
    return _tupfe(hole(bild, x, y), zx + versatz, zy + versatz, form)


def _tupfe(farbe, x, y, form):
    gx, gy = np.floor(x).astype(int), np.floor(y).astype(int)
    summe, menge = np.zeros((form[0] * form[1], 4)), np.zeros(form[0] * form[1])
    for a in (0, 1):
        for b in (0, 1):
            w = (1 - np.abs(x - gx - a)) * (1 - np.abs(y - gy - b))
            gut = (gx + a >= 0) & (gx + a < form[1]) & (gy + b >= 0) & (gy + b < form[0])
            ort = ((gy + b) * form[1] + gx + a)[gut]
            menge += np.bincount(ort, w[gut], form[0] * form[1])
            for k in range(4):
                summe[:, k] += np.bincount(ort, (farbe[:, k] * w)[gut], form[0] * form[1])
    return (summe / np.maximum(menge, 0.35)[:, None]).reshape(*form, 4)


def tuch(bild, x, y, feld):
    """feld(x, y) gibt die Verschiebung eines Bildpunkts. Gesucht wird die Stelle, die nach (x, y) wandert."""
    sx, sy = x.copy(), y.copy()
    for _ in range(6):
        dx, dy = feld(sx, sy)
        sx, sy = x - dx, y - dy
    return hole(bild, sx, sy)


def lege(unten, oben):
    return oben + unten * (1 - oben[..., 3:])


def ohne_splitter(bild, klein=0.01):
    """Entfernt kleine Stücke, die lose neben der Figur schweben."""
    teile, _ = ndimage.label(bild[..., 3] > 0.03)
    groesse = np.bincount(teile.ravel())
    lose = groesse < klein * groesse[1:].max()
    lose[0] = False
    return np.where(lose[teile][..., None], 0, bild)
