# Wesen aus werkzeuge/modelle/wesen.py: Sie kommen als fertige 3D-Modelle, geholt mit hole_wesen.py.
import numpy as np

from krabbler import Krabbler
from schwebe import Geist, Qualle


def spinne():
    """Das Gerippe aus modelle/wesen.py: Seine Beine sind schon beim Bauen genau bestimmt"""
    g = dict(hinten=(0, 0.74, -0.3), vorn=(0, 0.76, 0.35), kopf=(0, 0.72, 0.75))
    k = [
        ('rumpf', None, 'hinten', 'vorn', dict(dick=2.0)),
        ('kopf', 'rumpf', 'vorn', 'kopf', dict(raum=((-0.2, 0.2), (0.3, 1.1), (0.44, 1.2)))),
    ]
    beine = {}
    for i in range(4):
        for s, n in ((-1, 'r'), (1, 'l')):
            a, y = -0.75 + i * 0.5, -0.25 + i * 0.18
            q = f'bein{i}{n}'
            p = np.array([0, 0.62 + 0.08 - y * 0.05, -y])
            g[q + 'h'], g[q + 'k'], g[q + 'f'] = p, p + [s * 0.48, 0.42, -a * 0.35], np.array([s * 0.92, 0, -a * 0.9])
            k += [(q + '_o', 'rumpf', q + 'h', q + 'k'), (q + '_u', q + '_o', q + 'k', q + 'f')]
            beine[q] = dict(phase=(i + (s > 0)) % 2 * 0.5)
    return dict(
        gelenke=g,
        knochen=k,
        beine=beine,
        fuesse=tuple(q + 'f' for q in beine),
        vorne=('bein0r', 'bein0l'),
        wesen=Krabbler,
        gang='krabbeln',
        hoehe=1.9,
        hoch=170,
        hell=0.85,
        sprung=0.35,
        hebt=0.55,
        dick=0.21,
        kippt=2.6,
        anders=dict(weite=0.55, hub=0.12),
    )


WESEN = {
    'rippenspinne': spinne(),
    'nebelqualle': dict(wesen=Qualle, hell=1.0, saum=1.3, hoehe=1.8),
    'laternengeist': dict(wesen=Geist, saum=0.75, hoehe=2.0, schulter=(0.26, 1.4), arm_ab=0.33, arm_vor=0.3, arm_tief=0.82),
    'kokon': dict(fest=True, richtungen=(0,), zahl=dict(geht=1)),
    'herz': dict(fest=True, richtungen=(0,), hoch=420, zahl=dict(geht=1)),
}
