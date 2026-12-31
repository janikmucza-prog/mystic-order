# Zeichnet ein Netz mit Punktfarben schräg von oben: Tiefenpuffer, Licht wie auf den gemalten Figuren.
import numpy as np
from numba import njit


@njit(cache=True, fastmath=True)
def fuelle(p, f, w, h, tiefe, nr, bary):
    """p: Punkte (x, y nach unten, Tiefe: groß ist nah) in Bildpunkten. Füllt je Bildpunkt Dreieck und Anteile."""
    for i in range(len(f)):
        a, b, c = p[f[i, 0]], p[f[i, 1]], p[f[i, 2]]
        fl = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
        if abs(fl) < 1e-9:
            continue
        x0, x1 = max(0, int(np.ceil(min(a[0], b[0], c[0])))), min(w - 1, int(np.floor(max(a[0], b[0], c[0]))))
        y0, y1 = max(0, int(np.ceil(min(a[1], b[1], c[1])))), min(h - 1, int(np.floor(max(a[1], b[1], c[1]))))
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                u = ((x - a[0]) * (c[1] - a[1]) - (y - a[1]) * (c[0] - a[0])) / fl
                v = ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / fl
                if u < -1e-4 or v < -1e-4 or u + v > 1.0001:
                    continue
                z = a[2] + u * (b[2] - a[2]) + v * (c[2] - a[2])
                if z > tiefe[y, x]:
                    tiefe[y, x], nr[y, x] = z, i
                    bary[y, x, 0], bary[y, x, 1] = u, v


def raster(p, f, w, h):
    tiefe, nr, bary = np.full((h, w), -1e9), np.full((h, w), -1, np.int32), np.zeros((h, w, 2))
    fuelle(p.astype(np.float64), f, w, h, tiefe, nr, bary)
    return tiefe, nr, bary


def blick(v, azimut, hoehe=0.0):
    """Dreht den Körper: x nach rechts, y nach oben, z zum Betrachter. azimut: so weit schaut er nach rechts."""
    c, s = np.cos(azimut), np.sin(azimut)
    x, y, z = v[:, 0] * c + v[:, 2] * s, v[:, 1], -v[:, 0] * s + v[:, 2] * c
    c, s = np.cos(hoehe), np.sin(hoehe)
    return np.stack([x, y * c - z * s, y * s + z * c], 1)


def normalen(v, f):
    t = v[f]
    n = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
    aus = np.zeros_like(v)
    for k in range(3):
        for a in range(3):
            aus[:, a] += np.bincount(f[:, k], n[:, a], len(v))
    return aus / (np.linalg.norm(aus, axis=1)[:, None] + 1e-12)


def mische(werte, f, nr, bary):
    """Werte der Punkte an jedem Bildpunkt"""
    da = nr >= 0
    e = f[nr[da]]
    u, v = bary[da].T
    aus = np.zeros((*nr.shape, werte.shape[1]), np.float32)
    aus[da] = werte[e[:, 0]] * (1 - u - v)[:, None] + werte[e[:, 1]] * u[:, None] + werte[e[:, 2]] * v[:, None]
    return aus, da
