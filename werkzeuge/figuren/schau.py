# Ansichten zum Einrichten und Prüfen einer Figur, abgelegt in entwuerfe/figuren/probe/:
#   schau.py raster name ...    von vorn und von rechts mit Zentimeterraster, zum Ablesen der Gelenke
#   schau.py haut name ...      welcher Knochen welche Haut mitnimmt, je Knochen eine Farbe
#   schau.py rund name ...      acht Richtungen in Ruhe
#   schau.py bewegt name ... [-r1 -r6]   alle Abläufe in den genannten Richtungen
import colorsys
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

from bogen import bilder, lade
from ordner import PROBE, lade_koerper
from raster import blick, mische, normalen, raster

GRUND = 0.2


def bild(v, f, c, azimut, hoehe=0.0, n=380):
    """Schlichtes Bild des Körpers, 2,15 Einheiten passen in die Kante"""
    p, nn = blick(v, azimut, hoehe), blick(normalen(v, f), azimut, hoehe)
    m = n / 2.15
    _, nr, anteil = raster(np.stack([p[:, 0] * m + n / 2, n / 2 - p[:, 1] * m, p[:, 2] * m], 1), f, n, n)
    w, da = mische(np.c_[c, nn], f, nr, anteil)
    licht = np.clip(w[..., 3:] @ np.array([-0.5, 0.62, 0.6]), 0, 1)
    return np.where(da[..., None], w[..., :3] * (0.62 + 0.62 * licht)[..., None], GRUND).clip(0, 1)


def raster_blatt(name, n=760):
    v, f, c = lade_koerper(name)
    aus = []
    for azimut in (0, np.pi / 2):  # rechts im Blatt zeigt nach rechts, wohin die Figur schaut (z)
        i = Image.fromarray((bild(v, f, np.minimum(1, c * 1.5), azimut, n=n) * 255).astype('u1'))
        d = ImageDraw.Draw(i, 'RGBA')
        for k in range(-10, 11):
            p = n / 2 + k * 0.1 * n / 2.15
            farbe = (255, 255, 0, 110) if k % 5 == 0 else (255, 255, 255, 38)
            d.line((p, 0, p, n), fill=farbe)
            d.line((0, p, n, p), fill=farbe)
            if k % 2 == 0:
                d.text((p + 2, 2), f'{k / 10:.1f}', fill='yellow')
                d.text((2, n - p + 1), f'{k / 10:.1f}', fill='yellow')
        aus.append(np.asarray(i) / 255)
    return np.concatenate(aus, 1)


def haut_blatt(name):
    v, f, c, w, knochen, _ = lade(name)
    farben = np.array([colorsys.hsv_to_rgb(i * 0.381 % 1, 0.85 if i % 2 else 0.5, 1) for i in range(len(knochen))])
    c = farben[w.argmax(1)] * (0.35 + 0.65 * c.mean(1, keepdims=True) / max(0.2, c.mean())).clip(0, 1)
    v = v - [0, (v[:, 1].max() + v[:, 1].min()) / 2, 0]
    blicke = ((0, 0), (np.pi / 2, 0), (np.pi, 0), (-np.pi / 2, 0), (0, 1.4))
    return np.concatenate([bild(v, f, c, *b)[:, 20:360] for b in blicke], 1)


def rund_blatt(name):
    v, f, c, *_, fig = lade(name)
    v = v - [0, (v[:, 1].max() + v[:, 1].min()) / 2, 0]
    c = (c * fig.get('hell', 1.25)).clip(0, 1)
    v = v / max(1, np.abs(v).max())
    return np.concatenate([bild(v, f, c, k * np.pi / 4, 0.52, 270)[:, 20:250] for k in range(8)], 1)


def bewegt_blatt(name, richtungen, n=300):
    zeilen = {}
    for was, r, _, o, (x, y) in bilder(name, richtungen):
        halb = n // 2
        gross = np.zeros((3 * n, 3 * n, 4))
        oben, links = 2 * n - 55 - y, n + halb - x
        gross[oben : oben + o.shape[0], links : links + o.shape[1]] = o
        o = gross[n : 2 * n, n : 2 * n]
        zeilen.setdefault((was, r), []).append(o[..., :3] + GRUND * (1 - o[..., 3:]))
    zeilen = [np.concatenate(z, 1) for z in zeilen.values()]
    breit = max(z.shape[1] for z in zeilen)
    aus = np.concatenate([np.pad(z, ((0, 0), (0, breit - z.shape[1]), (0, 0))) for z in zeilen])
    return np.asarray(Image.fromarray((aus.clip(0, 1) * 255).astype('u1')).resize((breit * 2 // 5, len(aus) * 2 // 5))) / 255


if __name__ == '__main__':
    os.makedirs(PROBE, exist_ok=True)
    art, *namen = [a for a in sys.argv[1:] if a[0] != '-']
    richtungen = [int(a[2:]) for a in sys.argv if a[:2] == '-r'] or [1, 6]
    for name in namen:
        if art == 'bewegt':
            blatt = bewegt_blatt(name, richtungen)
        else:
            blatt = {'raster': raster_blatt, 'haut': haut_blatt, 'rund': rund_blatt}[art](name)
        Image.fromarray((blatt * 255).astype('u1')).save(f'{PROBE}{name}-{art}.png')
        print(f'{PROBE}{name}-{art}.png')
