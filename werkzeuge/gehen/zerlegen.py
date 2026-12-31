# Zerlegt ein Figurenbild anhand der Gelenke in Ebenen: Beine, Arme und Körper. Verdeckte Ansätze werden ergänzt.
import numpy as np
from scipy import ndimage


def abstand(x, y, a, b):
    d = np.subtract(b, a, dtype=float)
    t = np.clip(((x - a[0]) * d[0] + (y - a[1]) * d[1]) / max(1e-6, d @ d), 0, 1)
    return np.hypot(x - a[0] - d[0] * t, y - a[1] - d[1] * t)


def naehe(x, y, kette, radien):
    """Abstand zur Kette in Vielfachen der Gliederdicke."""
    return np.min([abstand(x, y, kette[i], kette[i + 1]) / radien[i] for i in range(len(kette) - 1)], 0)


def _ergaenze(bild, eigen, dazu):
    """Setzt die Farbe des nächsten eigenen Bildpunkts in die Fläche dazu."""
    if not eigen.any():
        return
    _, (iy, ix) = ndimage.distance_transform_edt(~eigen, return_indices=True)
    bild[dazu] = bild[iy[dazu], ix[dazu]] * [0.8, 0.8, 0.8, 0]
    bild[dazu, 3] = 1


def _waehle(rgba, g, x, y):
    """Jeder Bildpunkt gehört zu einem Bein, einem Arm oder dem Körper (letzte Nummer)."""
    saum = g['saum']
    linie = np.interp(x, [p[0] for p in saum], [p[1] for p in saum]) if isinstance(saum, list) else np.full(x.shape, float(saum))
    beine = [naehe(x, y, k['punkte'], k['dick']) for k in g['beine']]
    arme = [naehe(x, y, k['punkte'], k['dick']) for k in g.get('arme', [])]
    wahl = np.argmin(np.stack([np.where(y > linie, n, 9) for n in beine] + arme + [np.full(x.shape, 1.0)]), 0)
    # Lose Splitter von Waffen, Netzen oder Stiefeln gehören zum nächsten Glied, nicht zum Körper
    alle = beine + arme
    teile, _ = ndimage.label((wahl == len(alle)) & (rgba[..., 3] > 0.02))
    groesse = np.bincount(teile.ravel())
    if alle and len(groesse) > 2:
        nah = np.min(alle, 0)
        lose = (teile > 0) & (groesse[teile] < 900) & (nah < 4)
        wahl[lose] = np.argmin(np.stack(alle), 0)[lose]
    return wahl, linie, beine


def _bein(rgba, g, i, wahl, linie, beine):
    """Ein Bein mit dem Stück, das unter Gewand oder Rumpf weitergeht."""
    y, x = np.mgrid[0 : rgba.shape[0], 0 : rgba.shape[1]].astype(float)
    k, da = g['beine'][i], rgba[..., 3] > 0.35
    eigen = (wahl == i) & (rgba[..., 3] > 0.02)
    e = np.where(eigen[..., None], rgba, 0)
    koerper = wahl == len(g['beine']) + len(g.get('arme', []))
    # Nackte Beine gehen weich in den Rumpf über: im Übergang zeigen beide Ebenen dasselbe Bild
    band = koerper & (y <= linie) & (y > linie - g.get('weich', 0) * 1.4) & (beine[i] < 1.1) & (beine[i] <= np.min(beine, 0))
    e[band] = rgba[band]
    eigen = eigen | band
    schlank = 0.75 if g['gang'] == 'rennen' else 0.42  # beim Gehen im langen Rock schaut nur das Schienbein hervor
    weit = beine[i] < schlank if g.get('gewand') else abstand(x, y, *k['punkte'][:2]) < k['dick'][0] * g.get('fuell', 0.8)
    _ergaenze(e, eigen & da, da & ~eigen & weit)
    return e


def zerlege(rgba, g):
    """rgba 0..1, g: Gelenke. Gibt Körper, Beine, Arme als Bilder mit vormultiplizierter Deckung zurück."""
    h, b = rgba.shape[:2]
    y, x = np.mgrid[0:h, 0:b].astype(float)
    da = rgba[..., 3] > 0.35
    wahl, linie, abstaende = _waehle(rgba, g, x, y)
    beine = [_bein(rgba, g, i, wahl, linie, abstaende) for i in range(len(g['beine']))]
    arme = [np.where((wahl == len(beine) + i)[..., None], rgba, 0) for i in range(len(g.get('arme', [])))]
    rest = np.where((wahl == len(beine) + len(arme))[..., None], rgba, 0)
    # Hinter den Gliedern geht der Rumpf weiter, sonst klafft beim Schwingen ein Loch
    if 'rumpf' in g:
        rumpf = abstand(x, y, *g['rumpf'][:2]) < g['rumpf'][2]
        verdeckt = wahl < len(beine) + len(arme) if not g.get('zweibeiner', True) else (wahl >= len(beine)) & (wahl < len(beine) + len(arme))
        _ergaenze(rest, rest[..., 3] > 0.6, verdeckt & rumpf & da)
    if beine and g.get('weich'):
        t = np.clip((linie - y) / g['weich'], 0, 1)
        nah = np.min(abstaende, 0) < 1.1
        rest[..., 3] *= np.where(nah, t * t * (3 - 2 * t), 1)
    fertig = []
    for e in [rest, *beine, *arme]:
        e = e.copy()
        e[..., :3] *= e[..., 3:]
        fertig.append(e)
    return fertig[0], fertig[1 : 1 + len(beine)], fertig[1 + len(beine) :]
