# Alle Bilder einer Figur: jeder Ablauf in jeder Richtung, eng in ein Blatt gepackt, dazu die Angaben für masse.json.
import numpy as np
from PIL import Image

import fest
import gang
from gestalten.verzeichnis import FIGUREN
from malen import NEIGUNG, male
from ordner import lade_koerper
from pose import stelle, ziehe
from skelett import Knochen, haut, reisse, tiefe

HOCH, BREIT = 190, 2048  # Körperhöhe im Bogen, Breite des Blatts
ZAHL = dict(steht=4, geht=10, schlag=8, zuckt=1, faellt=5)
SCHRAEG = dict(faellt=(1, 3, 5, 7))  # am Boden genügen vier Richtungen
TRIFFT = 4  # auf diesem Bild des Schlags sitzt der Treffer
SCHLAGZEIT = [0.1, 0.22, 0.36, 0.44, 0.5, 0.6, 0.72, 0.9]


def faerbe(v, c, flecken):
    """Was das Formen erfunden hat, bekommt eine passende Farbe. flecken: [(Raum, Farbe)]"""
    for raum, ton in flecken:
        drin = np.all([(v[:, a] >= raum[a][0]) & (v[:, a] <= raum[a][1]) for a in range(3)], 0)
        hell = c[drin].mean(1, keepdims=True)
        c[drin] = np.array(ton) * (0.6 + 0.9 * np.minimum(1.8, hell / max(0.05, hell.mean())))


def lade(name):
    """Körper mit Haut und Knochen, der Standpunkt liegt im Ursprung"""
    v, f, c = lade_koerper(name)
    fig = FIGUREN[name]
    if 'gelenke' not in fig:
        return v - [0, v[:, 1].min(), 0], f, c, None, None, fig
    faerbe(v, c, fig.get('farbe', []))
    g = {k: np.array(p if len(p) == 3 else (*p, tiefe(v, *p)), float) for k, p in fig['gelenke'].items()}
    for zeh in ('zeh_r', 'zeh_l'):  # Zehen ohne Tiefe zeigen gerade nach vorn
        if len(fig['gelenke'].get(zeh, (0, 0, 0))) == 2:
            g[zeh][2] = g[zeh.replace('zeh', 'knoechel')][2] + 0.17
    knochen = [Knochen(n, e, g[a], g[b], **(o[0] if o else {})) for n, e, a, b, *o in fig['knochen']]
    fuesse = np.mean([g[k] for k in fig.get('fuesse', ('knoechel_r', 'knoechel_l'))], 0)
    stand = fuesse * [1, 0, 1] + [0, v[:, 1].min(), 0]
    w = haut(v, f, knochen)
    for k in knochen:
        k.von, k.bis = k.von - stand, k.bis - stand
    return v - stand, f, c, w, knochen, fig


def phase(was, k, n):
    if was == 'schlag':
        return SCHLAGZEIT[k]
    return {'zuckt': 0.3, 'faellt': (k + 1) / n}.get(was, k / n)


def zahl_von(fig):
    return {**ZAHL, **fig.get('zahl', {})}


def richtungen_von(fig, was):
    return fig.get('richtungen') or SCHRAEG.get(was, range(8))


def bilder(name, nur=None):
    """Nacheinander: Ablauf, Richtung, Nummer, Bild, Standpunkt. nur: diese Richtungen genügen"""
    fig = FIGUREN[name]
    hoch, zahl = fig.get('hoch', HOCH), zahl_von(fig)
    if fig.get('fest'):
        yield from fest.bilder(name, hoch, zahl)
        return
    v, f, c, w, knochen, fig = lade(name)
    hoehe = fig.get('hoehe', v[:, 1].max())
    wesen = fig['wesen'](knochen, hoehe, fig)
    mass = hoch / (hoehe * np.cos(NEIGUNG))
    for was, n in zahl.items():
        for k in range(n):
            h = getattr(wesen, was)(phase(was, k, n))
            u = h(v) if callable(h) else ziehe(v, w, knochen, stelle(knochen, h), getattr(wesen, 'boden', None))
            ganz = reisse(v, u, f)
            for r in richtungen_von(fig, was):
                if nur is None or r in nur:
                    yield was, r, k, *male(u, ganz, c, r * np.pi / 4, mass, fig.get('hell', 1.25))


def schneide(o, stand):
    da = o[..., 3] > 0.03
    ys, xs = np.flatnonzero(da.any(1)), np.flatnonzero(da.any(0))
    return o[ys[0] : ys[-1] + 1, xs[0] : xs[-1] + 1], int(stand[0] - xs[0]), int(stand[1] - ys[0])


def packe(name):
    """Gibt Blatt und Angaben zurück. Felder je Bild: x, y, Breite, Höhe, Standpunkt x, y"""
    fig = FIGUREN[name]
    alle = [(was, r, k, *schneide(o, stand)) for was, r, k, o, stand in bilder(name)]
    x = y = zeile = 0
    orte = {}
    for was, r, k, o, fx, fy in sorted(alle, key=lambda e: -e[3].shape[0]):
        h, b = o.shape[:2]
        if x + b + 1 > BREIT:
            x, y, zeile = 0, y + zeile + 1, 0
        orte[was, r, k] = (x, y, b, h, fx, fy, o)
        x, zeile = x + b + 1, max(zeile, h)
    blatt = np.zeros((y + zeile, BREIT, 4), np.float32)
    for x, y, b, h, *_, o in orte.values():
        blatt[y : y + h, x : x + b] = o
    blatt[..., :3] /= np.maximum(blatt[..., 3:], 1e-4)
    ablaeufe = {
        was: {'bilder': n, 'felder': [list(orte[was, r, k][:6]) for r in richtungen_von(fig, was) for k in range(n)]}
        for was, n in zahl_von(fig).items()
    }
    ablaeufe['schlag']['trifft'] = TRIFFT
    weite = {**gang.ARTEN.get(fig.get('gang'), {}), **fig.get('anders', {})}.get('weite', 1)
    blatt = Image.fromarray((blatt.clip(0, 1) * 255).round().astype('u1'), 'RGBA')
    massig = fig.get('massig', 1)  # Kolosse zählen höher als sie sind, sonst verdecken sie den Helden
    return blatt, {'hoehe': round(fig.get('hoch', HOCH) * massig), 'weite': round(weite / massig, 3), 'ablaeufe': ablaeufe}
