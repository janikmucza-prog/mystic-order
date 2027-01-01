# Verpackt die Körper der Helden fürs Spiel: bilder/helden/<klasse>.json. Aufruf: packe_helden.py [name ...]
# Der gemalte Körper ohne seine Waffe, dazu je Haltung die Lage aller Knochen in jedem Bild. Das Spiel malt daraus
# den Helden mit allem, was er trägt (src/grafik/helden/). Braucht zusätzlich fast_simplification.
import base64
import json
import os
import sys

import fast_simplification
import numpy as np
from scipy.spatial import cKDTree

from ordner import lade_koerper
from bogen import HOCH, TRIFFT, lade, phase, richtungen_von, zahl_von
from gang import ARTEN
from haltungen import Gehalten
from malen import NEIGUNG
from pose import stelle

ZIEL = 'bilder/helden/'
PUNKTE = 42000
# Die Haltung, in der die Klasse gemalt ist
EIGEN = dict(glockenschmied='zwei', spiegeltaenzer='doppel', dornenjaeger='schuss')
# Kopf, abgelesen mit schau.py raster: Mitte, Breite eines Helms, darüber verschwinden Haar und Hut unter dem Helm
KOPF = dict(
    glockenschmied=dict(mitte=(-0.03, 0.82, 0.0), breit=0.25, ab=0.86),
    spiegeltaenzer=dict(mitte=(0.01, 0.82, 0.01), breit=0.25, ab=0.84),
    dornenjaeger=dict(mitte=(-0.1, 0.8, 0.0), breit=0.27, ab=0.8),
    gezeitenruferin=dict(mitte=(0.06, 0.82, -0.02), breit=0.24, ab=0.84),
    schwarmhirte=dict(mitte=(0.16, 0.8, 0.0), breit=0.27, ab=0.81),
    sternenleser=dict(mitte=(0.05, 0.79, -0.18), breit=0.25, ab=0.83),
)
# Taschen und Gepäck, über die keine Rüstung wächst: (x von, bis), (y von, bis), (z von, bis)
GEPAECK = dict(glockenschmied=[((-1, 1), (-0.15, 0.4), (-1, -0.37))])
# Was über der Hand schwebt, zieht über die linke Schulter um, dort stört es keine Waffe
SCHWEBT = dict(gezeitenruferin=0.842, sternenleser=0.8)  # ab dieser Höhe, darunter liegen die Fingerspitzen
VERHUELLT = dict(gezeitenruferin=['boots'])  # Plätze, von denen nichts zu sehen ist
HALTUNGEN = [
    (h, s) for h in ('eine', 'zwei', 'doppel', 'schuss', 'stab') for s in (False, True) if (h, s) != ('doppel', True)
]

b64 = lambda a: base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()


def ohne_waffe(name, v, f, c, w, knochen):
    namen = [k.name for k in knochen]
    fremd = w[:, [i for i, n in enumerate(namen) if n.startswith('waffe')]].sum(1) > 0.5
    if name in SCHWEBT:  # nur was wirklich frei schwebt, die Fingerspitzen bleiben an der Hand
        frei = fremd & (v[:, 1] > SCHWEBT[name] * v[:, 1].max())
        k = {k.name: k for k in knochen}
        v[frei] += k['oberarm_l'].von + np.array([0.11, 0.2, -0.04]) * v[:, 1].max() - v[frei].mean(0)
        w[frei] = np.eye(len(namen))[namen.index('brust')]
        w[fremd & ~frei] = np.eye(len(namen))[namen.index('unterarm_r')]
        return f[frei[f].all(1) | ~frei[f].any(1)]
    return f[~fremd[f].any(1)]


def verkleinere(v, f, c, w):
    """Weniger Punkte, Farbe und Gewichte als Mittel der alten Nachbarn"""
    benutzt = np.unique(f)
    neu = np.full(len(v), -1)
    neu[benutzt] = np.arange(len(benutzt))
    v, f, c, w = v[benutzt], neu[f], c[benutzt], w[benutzt]
    anteil = max(0.0, 1 - PUNKTE / len(v))
    p, q = fast_simplification.simplify(v.astype('f4'), f.astype('i4'), target_reduction=anteil)
    ort = cKDTree(p).query(v)[1]
    zahl = np.bincount(ort, minlength=len(p))
    mittel = (
        lambda a: np.stack([np.bincount(ort, a[:, i], len(p)) for i in range(a.shape[1])], 1) / np.maximum(1, zahl)[:, None]
    )
    leer = zahl == 0
    nah = cKDTree(v).query(p[leer])[1]
    farbe, haut = mittel(c), mittel(w)
    farbe[leer], haut[leer] = c[nah], w[nah]
    return p, q, farbe, haut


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
            lage = stelle(knochen, getattr(wesen, was)(phase(was, k, n)))
            alle += [np.c_[lage[q.name][0], lage[q.name][1]] for q in knochen]
    return b64(np.array(alle, '<f4'))


def packe(name):
    v, f, c, w, knochen, fig = lade(name)
    hoehe = fig.get('hoehe', v[:, 1].max())
    stand = lade_koerper(name)[0][0] - v[0]
    f = ohne_waffe(name, v, f, c, w, knochen)
    p, q, farbe, haut = verkleinere(v, f, c, w)
    mass = float(np.abs(p).max())
    nr, g = packe_haut(haut)
    zahl = zahl_von(fig)
    eigen = EIGEN.get(name)
    haltungen = {}
    for h, schild in HALTUNGEN:
        wesen = Gehalten(knochen, hoehe, fig, h, schild, h == eigen)
        haltungen[h + ('_schild' if schild else '')] = ablaeufe(wesen, knochen, zahl)
    r = lambda a: [round(float(x), 4) for x in a]
    k = KOPF[name]
    return dict(
        kopf=dict(
            mitte=r(k['mitte'] - stand), breit=k['breit'], ab=round(float(k['ab'] - stand[1]), 4), dreh=k.get('dreh', 0)
        ),
        gepaeck=[[r(np.array(a) - stand[i]) for i, a in enumerate(raum)] for raum in GEPAECK.get(name, [])],
        verhuellt=VERHUELLT.get(name, []),
        hoehe=round(float(hoehe), 4),
        hoch=fig.get('hoch', HOCH),
        weite={**ARTEN[fig['gang']], **fig.get('anders', {})}['weite'],
        hell=fig.get('hell', 1.25),
        neigung=round(float(NEIGUNG), 5),
        robe=fig.get('robe', 0),
        trifft=TRIFFT,
        bilder=zahl,
        richtungen={was: list(richtungen_von(fig, was)) for was in zahl},
        knochen=[dict(name=k.name, von=r(k.von), bis=r(k.bis)) for k in knochen],
        mass=mass,
        orte=b64((p / mass * 32000).round().astype('<i2')),
        farben=b64((farbe.clip(0, 1) * 255).round().astype('u1')),
        haut=b64(nr),
        anteile=b64(g),
        flaechen=b64(q.astype('<u2')),
        haltungen=haltungen,
    )


if __name__ == '__main__':
    os.makedirs(ZIEL, exist_ok=True)
    for name in sys.argv[1:] or (
        'glockenschmied',
        'spiegeltaenzer',
        'dornenjaeger',
        'gezeitenruferin',
        'schwarmhirte',
        'sternenleser',
    ):
        d = packe(name)
        with open(f'{ZIEL}{name}.json', 'w') as datei:
            json.dump(d, datei, separators=(',', ':'))
        print(name, len(d['orte']) // 8, 'Punkte', os.path.getsize(f'{ZIEL}{name}.json') // 1024, 'KB', flush=True)
