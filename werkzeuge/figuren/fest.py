# Festgewachsene (Kokon, Herz) drehen sich nie: Sie behalten ihr Bild von vorn und das des Ausbruchs.
# Die Haut atmet, bläht sich beim Ausbruch und sackt am Ende zusammen.
import json

import numpy as np
from PIL import Image

from ordner import MALEREI

# Breite und Höhe je Bild
SCHLAG = [(1, 1), (0.98, 1.01), (0.95, 1.02), (0.97, 1.01), (1.05, 0.98), (1.04, 0.98), (1.02, 0.99), (1, 1)]
STURZ = [(1.02, 0.94), (1.05, 0.8), (1.1, 0.64), (1.14, 0.5), (1.15, 0.45)]


def bilder(name, hoch, zahl):
    masse = json.load(open(f'{MALEREI}masse.json'))[name]

    def hole(ansicht, breit, hochmal):
        im = Image.open(f'{MALEREI}{name}-{ansicht}.webp').convert('RGBA')
        b, h, fuss, *unten = masse[ansicht]
        gr = round(b * hoch * breit), round(h * hoch * hochmal)
        o = np.asarray(im.resize(gr, Image.LANCZOS)) / 255.0
        stand = round(fuss * hoch * breit), round(gr[1] - (unten or [0.04])[0] * hoch * hochmal)
        return np.dstack([o[..., :3] * o[..., 3:], o[..., 3]]), stand

    def bild(was, k):
        if was == 'schlag':
            return hole('schlag' if k > 3 else 'vorn', *SCHLAG[k])
        if was == 'zuckt':
            return hole('vorn', 0.95, 1.02)
        if was == 'faellt':
            return hole('vorn', *STURZ[k])
        return hole('vorn', 1 + 0.012 * np.sin(k * np.pi / 2), 1)

    for was, n in zahl.items():
        for k in range(n):
            yield was, 0, k, *bild(was, k)
