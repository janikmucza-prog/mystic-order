# Verpackt die geformten Helme fürs Spiel: bilder/helden/helme/<name>.json. Aufruf: packe_helme.py [name ...]
# Breite 1, Mitte im Ursprung, vorn ist z. Gelesen von src/grafik/helden/helm.js.
import json
import os
import sys

import fast_simplification
import numpy as np
from scipy.spatial import cKDTree

from ordner import lade_koerper
from packe_helden import ZIEL, b64

PUNKTE = 5000
HELL = 1.2  # die Malerei ist dunkler als die Bilder der Gegenstände
MASS = dict(laterne=0.8)  # Breite der Haube gegen das ganze Netz, wenn etwas absteht


def packe(name):
    v, f, c = lade_koerper(name)
    p, q = fast_simplification.simplify(v.astype('f4'), f.astype('i4'), target_reduction=max(0.0, 1 - PUNKTE / len(v)))
    farbe = c[cKDTree(v).query(p, 3)[1]].mean(1) * HELL
    lo, hi = p.min(0), p.max(0)
    p = (p - (lo + hi) / 2) / ((hi - lo)[0] * MASS.get(name, 1))
    mass = float(np.abs(p).max())
    return dict(
        mass=mass,
        orte=b64((p / mass * 32000).round().astype('<i2')),
        farben=b64((farbe.clip(0, 1) * 255).round().astype('u1')),
        flaechen=b64(q.astype('<u2')),
    )


if __name__ == '__main__':
    os.makedirs(f'{ZIEL}helme', exist_ok=True)
    for name in sys.argv[1:] or ('helm', 'visier', 'laterne'):
        with open(f'{ZIEL}helme/{name}.json', 'w') as datei:
            json.dump(packe(name), datei, separators=(',', ':'))
        print(name, os.path.getsize(f'{ZIEL}helme/{name}.json') // 1024, 'KB')
