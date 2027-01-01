# Bringt die gemalten Ansichten auf den Körper eines Helden: rundum.py name ...
# Ergebnis: entwuerfe/figuren/rundum/<name>.npz (Orte, Flächen, Vertrauen je Ansicht, Schatten) und <name>.webp (das Blatt).
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage, sparse
from scipy.spatial import cKDTree

from ansichten import BREIT, HOCH, LUFT, passe_ein, schatten, sicht
from bemale import ohne_splitter
from ordner import MALEREI, NETZ, RUNDUM
from randlicht import ohne_kaltes_licht

NAMEN = ('vorn', 'rechts', 'hinten', 'links')


def lade(name, ansicht):
    i = Image.open(f'{MALEREI}{name}-{ansicht}.webp').convert('RGBA')
    i = i.crop(i.getchannel('A').point(lambda v: 255 * (v > 24)).getbbox())
    return ohne_kaltes_licht(np.asarray(i) / 255.0, name)


def zelle(bild):
    """Die Ansicht in der Mitte ihres Felds. Die Farbe läuft über den Rand hinaus weiter, so mischt sich kein Hintergrund hinein"""
    fest = ndimage.binary_erosion(bild[..., 3] > 0.9, iterations=2)
    m = min(HOCH * LUFT / bild.shape[0], BREIT * LUFT / bild.shape[1])
    h, b = round(bild.shape[0] * m), round(bild.shape[1] * m)
    x, y = (BREIT - b) // 2, (HOCH - h) // 2
    gross = lambda a: np.asarray(Image.fromarray((a * 255).astype('u1')).resize((b, h), Image.LANCZOS)) / 255
    feld, deckt = np.zeros((HOCH, BREIT, 3)), np.zeros((HOCH, BREIT), bool)
    feld[y : y + h, x : x + b], deckt[y : y + h, x : x + b] = gross(bild[..., :3]), gross(fest.astype('f4')) > 0.9
    iy, ix = ndimage.distance_transform_edt(~deckt, return_distances=False, return_indices=True)
    return feld[iy, ix], lambda p: p[:, :2] * m + [x, y]


def glaette(wert, netz, zahl, runden):
    for _ in range(runden):
        wert = 0.5 * wert + 0.5 * (netz @ wert) / zahl
    return wert


def koerper(name):
    d = np.load(f'{NETZ}{name}.npz')
    return ohne_splitter(d['v'].astype('f8'), d['f'])


def lies_farbe(bild, q):
    return np.stack(
        [ndimage.map_coordinates(bild[..., s], [q[:, 1], q[:, 0]], order=1, mode='nearest') for s in range(3)], 1
    )


def grundfarben(name):
    """Grobe Farben rundum, nur aus dem Bild von vorn: jede Stelle nimmt, was vorn auf gleicher Höhe liegt"""
    v, f = koerper(name)
    bild = lade(name, 'vorn')
    p, _ = passe_ein(v, f, bild, 0)
    feld, stelle = zelle(bild)
    c, g = lies_farbe(feld, stelle(p)), sicht(v, f, 0, p)
    gut, mass = g > 0.5, np.array([1, 1.6, 0.25])
    nah = cKDTree(v[gut] * mass).query(v * mass, 12)[1]
    k = np.clip(g / 0.5, 0, 1)[:, None]
    return v, f, c * k + c[gut][nah].mean(1) * (1 - k)


def bemale(name):
    v, f = koerper(name)
    felder, orte, vertrauen = [], [], []
    for nr, ansicht in enumerate(NAMEN):
        bild = lade(name, ansicht)
        p, fehler = passe_ein(v, f, bild, nr)
        feld, stelle = zelle(bild)
        g = sicht(v, f, nr, p)
        # Am Umriss ist das Gemalte unsicher, ebenso alles, was danebenliegt
        innen = ndimage.distance_transform_edt(np.pad(bild[..., 3] > 0.5, 1))[1:-1, 1:-1]
        g *= np.clip(ndimage.map_coordinates(innen, [p[:, 1], p[:, 0]], order=1, mode='constant') / 9, 0, 1)
        q = stelle(p)
        felder.append(feld), orte.append(q), vertrauen.append(g)
        print(name, ansicht, 'Abweichung', round(fehler, 3), flush=True)
    e = np.r_[f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]
    netz = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (len(v), len(v))).tocsr()
    netz = netz + netz.T
    zahl = np.asarray(netz.sum(1)).ravel()[:, None] + 1e-9
    g = glaette(np.stack(vertrauen, 1), netz, zahl, 6)
    g[:, [0, 2]] *= 1.35  # vorn und hinten sind genauer gemalt als die Seiten
    farben = np.stack([lies_farbe(a, q) for a, q in zip(felder, orte)], 1)
    w = g**4
    c = (farben * w[..., None]).sum(1) / np.maximum(w.sum(1), 1e-9)[:, None]
    blind = g.max(1) < 0.12  # was keine Ansicht zeigt, bekommt die Farbe des nächsten gesehenen Nachbarn
    c[blind] = c[~blind][cKDTree(v[~blind]).query(v[blind], 6)[1]].mean(1)
    c = np.where(blind[:, None], glaette(c, netz, zahl, 20), c)
    hell = glaette(schatten(v, f)[:, None], netz, zahl, 2)[:, 0]
    # Je Ansicht acht Zahlen: aus dem Ort im Körper wird die Stelle auf dem Blatt (0 bis 1)
    eins = np.c_[v, np.ones(len(v))]
    karten = [np.linalg.lstsq(eins, (q + [nr * BREIT, 0]) / [4 * BREIT, HOCH], rcond=None)[0].T for nr, q in enumerate(orte)]
    os.makedirs(RUNDUM, exist_ok=True)
    np.savez_compressed(
        f'{RUNDUM}{name}.npz',
        v=v.astype('f4'),
        f=f.astype('u4'),
        g=g.astype('f2'),
        c=c.astype('f2'),
        hell=hell.astype('f2'),
        karten=np.array(karten),
    )
    Image.fromarray((np.hstack(felder).clip(0, 1) * 255).astype('u1')).save(f'{RUNDUM}{name}.webp', quality=88)


if __name__ == '__main__':
    for name in sys.argv[1:]:
        bemale(name)
