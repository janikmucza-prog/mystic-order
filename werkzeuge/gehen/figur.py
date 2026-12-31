# Baut aus einem stehenden Figurenbild die Bilder eines Schritts.
import math

import numpy as np
from scipy import ndimage

from . import lauf, schwingen, verbiegen
from .zerlegen import zerlege

RAND = 60  # Platz um die Figur für ausgreifende Glieder


def _stand(g):
    """Gelenke im ruhigen Stand. Viele Bilder zeigen die Figur schon mitten im Schritt, das wird herausgerechnet."""
    b = [np.array(k['punkte'], float) for k in g['beine']]
    if not g.get('zweibeiner', True):
        return b
    tief = np.mean([p[2, 1] for p in b])
    ruhig = []
    for p in b:
        hueft, laenge = p[0], tief - p[0, 1]
        knoechel = np.array([hueft[0] + (p[2, 0] - hueft[0]) * 0.55, tief])
        anteil = 0.52
        knie = hueft + (knoechel - hueft) * anteil + [(p[1, 0] - hueft[0]) * 0.25, 0]
        zeh = p[3] - p[2]
        zeh = zeh if zeh[1] > -4 else np.array([zeh[0], 8])
        ruhig.append(np.array([hueft, knie, knoechel, knoechel + zeh * min(1, 30 / max(1, np.hypot(*zeh)))]))
        ruhig[-1][0, 1] = tief - laenge
    return ruhig


class Figur:
    def __init__(self, rgba, g, blick, vorn):
        self.h = rgba.shape[0]
        self.g, self.blick, self.vorn = g, blick, vorn
        self.art = {**lauf.ARTEN[g['gang']], **g.get('anders', {})} if g['gang'] in lauf.ARTEN else None
        self.ruhig = _stand(g)
        # Bodenlanger Stoff: die Beine führen nur den Saum, zu sehen sind sie nicht
        self.koerper, self.beine, self.arme = zerlege(rgba, {**g, 'beine': []} if g.get('bodenlang') else g)
        by, bx = np.mgrid[-RAND : self.h + RAND, -RAND : rgba.shape[1] + RAND].astype(float)
        self.x, self.y = bx, by

    def bild(self, phase):
        if self.art is None:
            return self._schwebe(phase)
        neu = [self._bein(i, phase) for i in range(len(self.ruhig))]
        feld = self._feld(phase, neu)
        aus = np.zeros((*self.x.shape, 4))
        for i in sorted(range(len(self.beine)), key=lambda i: self._tiefe(i, neu)):
            q = neu[i].copy()
            von = self.g['beine'][i].get('wie', i)  # ein verdecktes Bein leiht sich das Bild des anderen
            k = self.g['beine'][von]
            e = verbiegen.glied(self.beine[von], self.x.shape, RAND, k['punkte'], q, k['dick'])
            hell = 1 + np.clip((q[2, 1] - self.ruhig[i][2, 1]) / self.h, -0.12, 0.05) * 1.8
            e[..., :3] *= hell
            aus = verbiegen.lege(aus, e)
        koerper = verbiegen.tuch(self.koerper, self.x, self.y, feld)
        if self.beine and self.g.get('gewand'):
            aus *= self._unter_saum(koerper[..., 3])[..., None]
        aus = verbiegen.lege(aus, koerper)
        for i, a in enumerate(self.g.get('arme', [])):
            aus = verbiegen.lege(aus, self._arm(i, a, phase, feld))
        if self.g.get('sauber'):
            aus = verbiegen.ohne_splitter(aus)
        return np.clip(aus, 0, 1)

    def _unter_saum(self, deckung):
        """Unter langem Stoff schauen nur die Füße hervor: alles über der Saumlinie bleibt verborgen."""
        da = deckung > 0.5
        unten = np.where(da.any(0), da.shape[0] - 1 - np.argmax(da[::-1], 0), 0)
        spalten = np.flatnonzero(unten > da.shape[0] * 0.6)
        linie = ndimage.minimum_filter1d(np.interp(np.arange(da.shape[1]), spalten, unten[spalten]), 9)
        # Neben dem Stoff gilt die übliche Saumhöhe, sonst steht dort ein halbes Bein frei. Wer rennt, zeigt es zu Recht
        if self.g['gang'] != 'rennen':
            linie = np.maximum(linie, np.median(unten[spalten]) - 0.04 * self.h)
        return np.clip((np.arange(da.shape[0])[:, None] - linie[None] + 8) / 4, 0, 1)

    def _phase(self, i, phase):
        return (phase + self.g['beine'][i].get('phase', i * 0.5)) % 1

    def _bein(self, i, phase):
        r = self.ruhig[i]
        l1, l2 = np.hypot(*(r[1] - r[0])), np.hypot(*(r[2] - r[1]))
        if self.g.get('zweibeiner', True):
            v = lauf.bein(self._phase(i, phase), self.art, self.h, l1, l2, 0.1 * self.h, phase)
            return r + lauf.aufs_bild(v, self.blick, self.vorn)
        vor, hoch, _ = lauf.fuss(self._phase(i, phase), self.art, self.h)
        z = lauf.huefte(phase, self.art, self.h)
        n = len(r)
        # Vierbeiner: die Glieder folgen dem Fuß nach unten hin immer stärker, das Knie hebt sich mit
        v = [(vor * (k / (n - 2)) ** 1.3, z * (1 - k / (n - 2)) + hoch * min(1, k / (n - 2) + 0.25 * (k == 1))) for k in range(n - 1)]
        return r + lauf.aufs_bild(np.array([*v, v[-1]]), self.blick, self.vorn)

    def _tiefe(self, i, neu):
        if 'ebene' in self.g['beine'][i]:
            return self.g['beine'][i]['ebene']
        return neu[i][2, 1]  # wer weiter unten steht, ist näher

    def _feld(self, phase, neu):
        g, h, art = self.g, self.h, self.art
        z = lauf.huefte(phase, art, h)
        hueft_y = np.mean([r[0, 1] for r in self.ruhig])
        wiegen = art['wiegen'] * h * math.sin(2 * math.pi * (phase + 0.25 - art['stand'] / 2)) * np.sign(self.ruhig[0][0, 0] - self.ruhig[-1][0, 0] + 0.1)
        kopf_y = g.get('hals', h * 0.2)
        drehung = art['dreh'] * math.sin(2 * math.pi * phase)
        kippt = art['kipp'] * math.cos(2 * math.pi * phase)
        mitte = np.mean([r[0, 0] for r in self.ruhig])
        folgt = g.get('tuch', 0.0)

        def feld(x, y):
            oben = np.clip(hueft_y - y, 0, None)
            lehnt = np.minimum(oben, hueft_y - kopf_y) + np.clip(kopf_y - y, 0, None) * 0.4
            dx = wiegen * np.clip(1 - oben / hueft_y * 0.4, 0, 1) + lehnt * art['neigung'] * 0.707 * self.blick
            dx = dx + (x - mitte) * drehung * np.clip(oben / (hueft_y - kopf_y), 0, 1)
            dy = (x - mitte) * kippt * np.clip(oben / (hueft_y - kopf_y), 0, 1)
            dy = dy - z + lehnt * art['neigung'] * (0.15 if self.vorn else -0.05)
            if folgt:
                tx, ty = self._gewand(x, y, neu, folgt)
                dx, dy = dx + tx, dy + ty
            for tx, ty in self._schwung(x, y, phase, hueft_y, mitte):
                dx, dy = dx + tx, dy + ty
            return dx, dy

        return feld

    def _schwung(self, x, y, phase, hueft_y, mitte):
        """Umhang, Schild und Hände, die nachschwingen, siehe schwingen.py."""
        if self.g.get('weht'):
            yield schwingen.umhang(y, phase, hueft_y, self.h, self.g['weht'], self.blick, self.vorn)
        links = 0 if self.ruhig[0][0, 0] < self.ruhig[-1][0, 0] else 1
        for p in self.g.get('pendel', []):
            seite = links if p[0] < mitte else 1 - links
            yield schwingen.pendel(x, y, p, self._phase(seite, phase), phase, self.h, self.blick, self.vorn)

    def _gewand(self, x, y, neu, folgt):
        """Stoff unter der Hüfte wird von den Beinen mitgenommen, links vom linken, rechts vom rechten."""
        a, b = (0, 1) if self.ruhig[0][0, 0] < self.ruhig[1][0, 0] else (1, 0)
        xa, xb = self.ruhig[a][0, 0], self.ruhig[b][0, 0]
        breit = max(64, abs(xb - xa) * 1.5)
        t = np.clip((x - (xa + xb) / 2) / breit + 0.5, 0, 1)
        t = t * t * (3 - 2 * t)
        dx, dy = 0, 0
        for i, gewicht in ((a, 1 - t), (b, t)):
            r, d = self.ruhig[i], neu[i] - self.ruhig[i]
            hoehen = [r[0, 1], r[1, 1], r[2, 1] + 20]
            weg = [0, d[1, 0], d[2, 0]]
            hub = [0, d[1, 1] - d[0, 1], d[2, 1] - d[0, 1]]
            dx = dx + gewicht * np.interp(y, hoehen, weg) * folgt
            dy = dy + gewicht * np.interp(y, hoehen, hub) * folgt * 0.45
        return dx, dy

    def _arm(self, i, a, phase, feld):
        p = np.array(a['punkte'], float)
        dx, dy = feld(p[:, 0].copy(), np.minimum(p[:, 1], p[0, 1] + 40).copy())
        schwung = self.art['arm'] * a.get('schwung', 1) * math.sin(2 * math.pi * (phase + a['phase'] - self.art['stand'] / 2 + 0.25))
        q = p + np.stack([dx, dy], 1)
        # Der Arm pendelt um die Schulter, der Unterarm beugt sich nach vorn stärker
        weit = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
        vor = weit * math.sin(schwung) * 0.75
        hoch = weit * (1 - math.cos(schwung)) + np.clip(weit - weit[1], 0, 60) * max(0, schwung) * 0.5
        n = min(len(p) - 1, a.get('gelenke', 2))
        v = lauf.aufs_bild(np.stack([vor, hoch], 1), self.blick, self.vorn)
        v[n + 1 :] = v[n] * 1.15  # Waffe und Schild bleiben in der Hand
        return verbiegen.glied(self.arme[i], self.x.shape, RAND, p, q + v, a['dick'])

    def _schwebe(self, phase):
        """Wesen ohne Schritt: Tentakel und Lumpen wehen in Wellen nach unten."""
        w = 2 * math.pi * phase
        ab, stark = self.g['ab'], self.g['weht'] * self.h

        def feld(x, y):
            t = np.clip((y - ab) / (self.h - ab), 0, 1)
            return stark * t**1.3 * np.sin(w - t * 4 + x * 0.02), stark * 0.4 * t * np.cos(w - t * 3 + x * 0.05)

        return np.clip(verbiegen.tuch(self.koerper, self.x, self.y, feld), 0, 1)
