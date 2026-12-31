# Legt die gemalte Vorder- und Rückansicht auf den Körper: bemale.py name ...
# Was keine der beiden zeigt, wird von den Rändern her ergänzt.
import sys

import numpy as np
from PIL import Image
from scipy import ndimage, sparse
from scipy.optimize import minimize
from scipy.spatial import cKDTree

from ordner import MALEREI, NETZ, speichere_koerper
from randlicht import ohne_randlicht, ohne_schattenseite
from raster import blick, normalen, raster

HOCH, LUFT = 110, 24  # verkleinerte Bildhöhe und Rand beim Suchen der Ansicht
SICHER = 0.38  # ab diesem Vertrauen gilt eine Farbe als gesehen


def lade_malerei(name, ansicht):
    i = Image.open(f'{MALEREI}{name}-{ansicht}.webp').convert('RGBA')
    i = i.crop(i.getchannel('A').point(lambda v: 255 * (v > 24)).getbbox())
    return ohne_randlicht(name, np.asarray(i) / 255.0)


def passe(v, f, bild, um):
    """Sucht Drehung, Höhe, Maßstab und Lage, bei denen der Umriss zum gemalten Bild passt. Gibt Orte im Bild und Fehler"""
    q = HOCH / bild.shape[0]
    breit = int(bild.shape[1] * q)
    ziel = np.asarray(Image.fromarray((bild[..., 3] * 255).astype('u1')).resize((breit, HOCH))) > 110
    ziel = np.pad(ziel, LUFT)

    def lege(w):
        azimut, hoehe, mass, tx, ty = w
        p = blick(v, azimut, hoehe)
        b0, b1 = p.min(0), p.max(0)
        m = HOCH / (b1[1] - b0[1]) * mass
        x = (p[:, 0] - (b0[0] + b1[0]) / 2) * m + breit / 2 + LUFT + tx
        y = ((b0[1] + b1[1]) / 2 - p[:, 1]) * m + HOCH / 2 + LUFT + ty
        return np.stack([x, y, p[:, 2] * m], 1)

    def fehler(w):
        u = raster(lege(w), f, ziel.shape[1], ziel.shape[0])[1] >= 0
        return 1 - (u & ziel).sum() / max(1, (u | ziel).sum())

    start = min((fehler((a, e, 1, 0, 0)), a, e) for a in um + np.linspace(-1.05, 1.05, 15) for e in (0, 0.12, 0.25))
    w = (start[1], start[2], 1, 0, 0)
    ecken = np.array([w] * 6) + np.vstack([np.zeros(5), np.diag([0.12, 0.08, 0.03, 2, 2])])
    r = minimize(fehler, w, method='Nelder-Mead', options=dict(initial_simplex=ecken, maxiter=160))
    p = lege(r.x)
    p[:, :2] = (p[:, :2] - LUFT) / q
    p[:, 2] /= q
    return p, r.fun


def hole(f, bild, p):
    """Farbe und Vertrauen je Punkt: nur was von dieser Seite zu sehen ist"""
    k, rand = 2, 40
    h, w = bild.shape[:2]
    q = p.copy()
    q[:, :2] = (p[:, :2] + rand) * k
    q[:, 2] *= k
    tiefe = raster(q, f, (w + 2 * rand) * k, (h + 2 * rand) * k)[0]
    x = q[:, 0].round().astype(int).clip(0, tiefe.shape[1] - 1)
    y = q[:, 1].round().astype(int).clip(0, tiefe.shape[0] - 1)
    frei = q[:, 2] > ndimage.maximum_filter(tiefe, 3)[y, x] - 3.5 * k
    n = normalen(np.c_[p[:, 0], -p[:, 1], p[:, 2]], f)
    # Farbe über den Rand der Malerei hinaus fortsetzen, die äußersten Punkte sind oft Mischfarben des Hintergrunds
    fest = ndimage.binary_erosion(bild[..., 3] > 0.9)
    weit, (iy, ix) = ndimage.distance_transform_edt(~fest, return_indices=True)
    cx, cy = p[:, 0].clip(0, w - 1), p[:, 1].clip(0, h - 1)
    lies = lambda b: ndimage.map_coordinates(b, [cy, cx], order=1, mode='nearest')
    c = np.stack([lies(bild[iy, ix, a]) for a in range(3)], 1)
    weit = lies(weit) + np.hypot(p[:, 0] - cx, p[:, 1] - cy)
    return c, np.clip((n[:, 2] - 0.12) / 0.5, 0, 1) ** 1.5 * frei * np.exp(-((weit / 5) ** 2))


def ergaenze(v, f, c, g):
    """Erst die Farbe des nächsten gesehenen Nachbarn, dann entlang der Oberfläche verlaufen lassen"""
    n, e = len(v), np.r_[f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]
    netz = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr()
    netz = ((netz + netz.T) > 0).astype('f4')
    fest = g > SICHER
    c[~fest] = c[fest][cKDTree(v[fest]).query(v[~fest])[1]]
    zahl = np.asarray(netz.sum(1)).ravel()[:, None] + 1e-6
    w = np.clip((g - 0.12) / 0.5, 0, 1)[:, None]
    aus = c.copy()
    for _ in range(60):
        aus = w * c + (1 - w) * (netz @ aus / zahl)
    return aus.clip(0, 1)


def bemale(name, v, f):
    vorn, hinten = lade_malerei(name, 'vorn'), lade_malerei(name, 'hinten')
    pv, ev = passe(v, f, vorn, 0.0)
    # Manche Rückansicht hält die Waffe in der falschen Hand: dann passt sie gespiegelt besser
    (ph, eh), hinten = min(((passe(v, f, b, np.pi), b) for b in (hinten, hinten[:, ::-1])), key=lambda a: a[0][1])
    (cv, gv), (ch, gh) = hole(f, vorn, pv), hole(f, hinten, ph)
    gh = gh * np.where(gv > 0.25, 0.05, 1.0)
    g = gv + gh
    c = (cv * gv[:, None] + ch * gh[:, None]) / np.maximum(g, 1e-6)[:, None]
    print(name, 'Abweichung vorn', round(ev, 3), 'hinten', round(eh, 3), 'gesehen', (g > SICHER).mean().round(2), flush=True)
    return ohne_schattenseite(v, f, ergaenze(v, f, c, g))


def ohne_splitter(v, f):
    """Lose Splitter fallen weg, größere freie Teile wie eine schwebende Kugel bleiben"""
    n, e = len(v), np.r_[f[:, [0, 1]], f[:, [1, 2]]]
    _, teil = sparse.csgraph.connected_components(sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), False)
    zahl = np.bincount(teil)
    gut = (zahl > 0.004 * zahl.max())[teil]
    neu = np.cumsum(gut) - 1
    v, f = v[gut], neu[f[gut[f].all(1)]]
    aussen = np.einsum('ij,ij->', v[f[:, 0]], np.cross(v[f[:, 1]], v[f[:, 2]])) > 0
    return v, (f if aussen else f[:, ::-1]).astype('i4')


if __name__ == '__main__':
    for name in sys.argv[1:]:
        d = np.load(f'{NETZ}{name}.npz')
        v, f = ohne_splitter(d['v'].astype('f8'), d['f'])
        speichere_koerper(name, v, f, bemale(name, v, f))
