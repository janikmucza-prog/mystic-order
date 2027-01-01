# Verpackt geformte Helme und klobige Waffen fürs Spiel: bilder/helden/formen/<name>.json. Aufruf: packe_formen.py [name ...]
# Helme haben Breite 1 und die Mitte im Ursprung, vorn ist z. Waffen stehen mit dem unteren Ende im Ursprung und sind 1 lang.
# waffe <name ...>: legt vorher das Bild aus dem Beutel als Malerei von vorn und hinten bereit. Gelesen von src/grafik/helden/formen.js.
import json
import os
import sys

import fast_simplification
import numpy as np
from PIL import Image, ImageOps
from scipy.spatial import cKDTree

from ordner import MALEREI, lade_koerper
from packe_helden import ZIEL, b64

HELME = ('helm', 'visier', 'laterne')
WAFFEN = ('hammer', 'kloeppel', 'tiefe')  # zu dick für die Kissenform aus relief.js
PUNKTE = dict(waffe=12000, helm=5000)
HELL = dict(waffe=0.72, helm=1.2)  # gegen die Malerei: Helme sind dort zu dunkel, Waffen zu hell
MASS = dict(laterne=0.8)  # Breite der Haube gegen das ganze Netz, wenn etwas absteht


def lege_bereit(name):
    bild = Image.open(f'bilder/gegenstaende/{name}.webp').convert('RGBA')
    bild.save(f'{MALEREI}{name}-vorn.webp', quality=92)
    ImageOps.mirror(bild).save(f'{MALEREI}{name}-hinten.webp', quality=92)


def packe(name):
    v, f, c = lade_koerper(name)
    waffe = name in WAFFEN
    art = 'waffe' if waffe else 'helm'
    p, q = fast_simplification.simplify(v.astype('f4'), f.astype('i4'), target_reduction=max(0.0, 1 - PUNKTE[art] / len(v)))
    farbe = c[cKDTree(v).query(p, 3)[1]].mean(1) * HELL[art]
    lo, hi = p.min(0), p.max(0)
    mitte = (lo + hi) / 2
    if waffe:  # der Stiel liegt auf der Achse, auch wenn der Kopf zu einer Seite übersteht
        unten = p[p[:, 1] < lo[1] + 0.3 * (hi - lo)[1]]
        mitte = np.array([unten[:, 0].mean(), lo[1], unten[:, 2].mean()])
    p = (p - mitte) / ((hi - lo)[1] if waffe else (hi - lo)[0] * MASS.get(name, 1))
    mass = float(np.abs(p).max())
    return dict(
        mass=mass,
        orte=b64((p / mass * 32000).round().astype('<i2')),
        farben=b64((farbe.clip(0, 1) * 255).round().astype('u1')),
        flaechen=b64(q.astype('<u2')),
    )


if __name__ == '__main__':
    args = sys.argv[1:]
    if args[:1] == ['waffe']:
        for name in args[1:] or WAFFEN:
            lege_bereit(name)
        sys.exit()
    os.makedirs(f'{ZIEL}formen', exist_ok=True)
    for name in args or HELME + WAFFEN:
        with open(f'{ZIEL}formen/{name}.json', 'w') as datei:
            json.dump(packe(name), datei, separators=(',', ':'))
        print(name, os.path.getsize(f'{ZIEL}formen/{name}.json') // 1024, 'KB')
