# Verpackt die Körper der Helden fürs Spiel: packe_helden.py [klasse-kleid ...]
# Ergebnis: bilder/helden/<klasse>-<kleid>.json mit Haut, Knochen und je Haltung der Lage aller Knochen in jedem Bild, dazu
# <klasse>-<kleid>.webp mit den vier Ansichten. Das Spiel malt daraus den Helden (src/grafik/helden/). Braucht fast_simplification.
import base64
import json
import os
import shutil
import sys

import fast_simplification
import numpy as np
from scipy.spatial import cKDTree

from ansichten import lage
from bogen import TRIFFT, phase, richtungen_von, zahl_von
from gang import ARTEN
from gelenke import ausschnitt, knochen_von
from gestalten.helden import HELDEN, HOCH, KLEIDER
from haltungen import Gehalten
from malen import NEIGUNG
from ordner import RUNDUM
from pose import stelle
from skelett import haut

ZIEL = 'bilder/helden/'
PUNKTE = 16000
FEIN = 12000  # so genau stehen Drehung und Verschiebung: Zwölftausendstel
VERHUELLT = dict(gezeitenruferin=['boots'])  # Plätze, von denen nichts zu sehen ist
HALTUNGEN = [
    (h, s) for h in ('eine', 'zwei', 'doppel', 'schuss', 'stab') for s in (False, True) if (h, s) != ('doppel', True)
]

b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
rund = lambda a: [round(float(x), 4) for x in a]


def verkleinere(v, f, werte):
    """Weniger Punkte, alle Werte als Mittel der alten Nachbarn"""
    p, q = fast_simplification.simplify(v.astype('f4'), f.astype('i4'), target_reduction=max(0.0, 1 - PUNKTE / len(v)))
    ort = cKDTree(p).query(v)[1]
    zahl = np.bincount(ort, minlength=len(p))
    aus = np.stack([np.bincount(ort, werte[:, i], len(p)) for i in range(werte.shape[1])], 1) / np.maximum(1, zahl)[:, None]
    leer = zahl == 0
    aus[leer] = werte[cKDTree(v).query(p[leer])[1]]
    return p, q, aus


def packe_haut(w):
    """Je Punkt die drei stärksten Knochen und ihr Anteil in 255steln"""
    nr = np.argsort(-w, 1)[:, :3]
    g = np.take_along_axis(w, nr, 1)
    g = np.round(g / g.sum(1, keepdims=True) * 255).astype(int)
    g[:, 0] = 255 - g[:, 1] - g[:, 2]
    return nr.astype('u1'), g.astype('u1')


def ablaeufe(wesen, knochen, zahl):
    """Je Bild und Knochen 3 x 4 Zahlen: Drehung und Verschiebung"""
    alle = []
    for was, n in zahl.items():
        for k in range(n):
            lagen = stelle(knochen, getattr(wesen, was)(phase(was, k, n)))
            alle += [np.c_[lagen[q.name][0], lagen[q.name][1]] for q in knochen]
    return b64((np.array(alle) * FEIN).round().clip(-32767, 32767).astype('<i2'))


def kopf(v, g, hoehe):
    """Wo ein Helm sitzt: Mitte, Breite, und ab welcher Höhe Haare und Hüte darunter verschwinden"""
    breit = 0.137 * hoehe
    x, y = g['augen'][0], g['augen'][1]
    vorn = v[np.hypot(v[:, 0] - x, v[:, 1] - y) < 0.02 * hoehe][:, 2].max()
    mitte = np.array([x, y + 0.012 * hoehe, vorn - 0.5 * breit])
    return dict(mitte=mitte, breit=round(breit, 4), ab=mitte[1] + 0.012 * hoehe, dreh=0)


def packe(name):
    klasse = name.split('-')[0]
    fig = dict(HELDEN[klasse], hoch=HOCH, zahl=dict(geht=12))
    d = np.load(f'{RUNDUM}{name}.npz')
    v, f = d['v'].astype('f8'), d['f'].astype('i4')
    bild = ausschnitt(name)
    vorn = lage(v, 0)[:, :2]  # Umriss und Bild haben denselben Kasten
    lo, hi = vorn.min(0), vorn.max(0)
    gelenke, knochen = knochen_von(name, v, (vorn - lo) / (hi - lo) * [bild.width, bild.height])
    stand = (gelenke['knoechel_r'] + gelenke['knoechel_l']) / 2 * [1, 0, 1] + [0, v[:, 1].min(), 0]
    w = haut(v, f, knochen)
    hoehe = float(np.ptp(v[:, 1]))
    sitz = kopf(v, gelenke, hoehe)
    for k in knochen:
        k.von, k.bis = k.von - stand, k.bis - stand
    karten = d['karten'].copy()
    karten[:, :, 3] += karten[:, :, :3] @ stand
    p, q, werte = verkleinere(v - stand, f, np.c_[w, d['g'], d['c'], d['hell']])
    n = len(knochen)
    nr, anteile = packe_haut(werte[:, :n])
    sicht, farbe, hell = werte[:, n : n + 4], werte[:, n + 4 : n + 7], werte[:, n + 7 :]
    byte = lambda a: b64((a.clip(0, 1) * 255).round().astype('u1'))
    mass, zahl = float(np.abs(p).max()), zahl_von(fig)
    return dict(
        kopf={**sitz, 'mitte': rund(sitz['mitte'] - stand), 'ab': round(float(sitz['ab'] - stand[1]), 4)},
        verhuellt=VERHUELLT.get(klasse, []),
        hoehe=round(hoehe, 4),
        hoch=HOCH,
        weite={**ARTEN[fig['gang']], **fig.get('anders', {})}['weite'],
        neigung=round(float(NEIGUNG), 5),
        robe=fig.get('robe', 0),
        trifft=TRIFFT,
        bilder=zahl,
        richtungen={was: list(richtungen_von(fig, was)) for was in zahl},
        knochen=[dict(name=k.name, von=rund(k.von), bis=rund(k.bis)) for k in knochen],
        karten=[round(float(x), 6) for x in karten.ravel()],
        mass=mass,
        fein=FEIN,
        orte=b64((p / mass * 32000).round().astype('<i2')),
        farben=byte(farbe),
        schatten=byte(hell),
        sicht=byte(sicht),
        haut=b64(nr),
        anteile=b64(anteile),
        flaechen=b64(q.astype('<u2')),
        haltungen={
            h + ('_schild' if s else ''): ablaeufe(Gehalten(knochen, hoehe, fig, h, s), knochen, zahl) for h, s in HALTUNGEN
        },
    )


if __name__ == '__main__':
    os.makedirs(ZIEL, exist_ok=True)
    for name in sys.argv[1:] or [f'{k}-{kleid}' for k in HELDEN for kleid in KLEIDER]:
        d = packe(name)
        with open(f'{ZIEL}{name}.json', 'w') as datei:
            json.dump(d, datei, separators=(',', ':'))
        shutil.copy(f'{RUNDUM}{name}.webp', f'{ZIEL}{name}.webp')
        print(name, len(d['orte']) // 8, 'Punkte', os.path.getsize(f'{ZIEL}{name}.json') // 1024, 'KB', flush=True)
