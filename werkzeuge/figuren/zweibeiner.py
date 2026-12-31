# Bewegungen der Zweibeiner: Stand, Schritt, Schlag, Zucken und Sturz als Haltungen für pose.py.
# Alle Längen in Körperhöhen (Fuß bis Scheitel), Winkel in Bogenmaß.
import math

import numpy as np

import gang
from pose import beuge, dreh, dreher, stelle, von_nach

weich = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))


class Zweibeiner:
    def __init__(self, knochen, hoehe, fig):
        self.k = {k.name: k for k in knochen}
        self.h, self.fig = hoehe, fig
        self.art = {**gang.ARTEN[fig.get('gang', 'gehen')], **fig.get('anders', {})}

    def beine(self, h, becken, ziele):
        """Stellt beide Beine: becken (3x3, Verschiebung), ziele je Seite: (vor, hoch, Fußneigung, seitlich)"""
        r, t = becken
        for s in 'rl':
            o, u, f = (self.k[n + s] for n in ('schenkel_', 'wade_', 'fuss_'))
            vor, hoch, winkel, quer = ziele[s]
            huefte = r @ o.von + t
            mitte = o.von * [1, 0, 1] + [0, u.bis[1], 0]
            z = mitte * [self.fig.get('spur', 0.75), 1, 1] + np.array([quer * self.h, hoch * self.h, vor * self.h])
            knie, z = beuge(
                huefte,
                np.linalg.norm(o.bis - o.von),
                np.linalg.norm(u.bis - u.von),
                z,
                (0.25 * np.sign(o.von[0]) * self.fig.get('knie', 1), 0, 1),
            )
            robe = self.fig.get(
                'robe', 0
            )  # unter langem Stoff beugen sich die Knie nur wenig, sonst sieht es nach Knien aus
            l = np.linalg.norm(o.bis - o.von) / (np.linalg.norm(o.bis - o.von) + np.linalg.norm(u.bis - u.von))
            knie = knie * (1 - robe) + (huefte + (z - huefte) * l) * robe
            zeh = f.bis - f.von
            h[o.name], h[u.name] = ('punkte', huefte, knie), ('punkte', knie, z)
            h[f.name] = ('punkte', z, z + dreh((1, 0, 0), -winkel) @ (zeh * [0.6, 1, 1]))
        return h

    def rumpf(self, h, hoch=0, vor=0, quer=0, neigen=0, drehen=0, kippen=0, becken=(0, 0), kopf=(0, 0)):
        """Becken, Brust und Kopf. drehen: Brust, becken: (drehen, kippen), kopf: (neigen, drehen) gegen die Brust"""
        b = self.k['becken']
        r = dreher(neigen * 0.3, becken[0], becken[1])
        t = b.von + np.array([quer, hoch, vor]) * self.h - r @ b.von
        h['becken'] = ('lage', r, t)
        h['bauch'] = dreher(neigen * 0.35, (drehen - becken[0]) * 0.5, kippen * 0.5 - becken[1])
        h['brust'] = dreher(neigen * 0.35, (drehen - becken[0]) * 0.5, kippen * 0.5)
        h['hals'] = dreher(-neigen * 0.55 + kopf[0], -drehen * 0.7 + kopf[1], -kippen * 0.6)
        return r, t

    def arm(self, h, s, schwung=0, beugen=0, ab=0, innen=0):
        """Arm aus der Ruhe: schwung nach vorn, beugen im Ellbogen, ab vom Körper weg"""
        v = -1 if s == 'r' else 1
        h['oberarm_' + s] = dreh((1, 0, 0), -schwung) @ dreh((0, 0, 1), v * ab)
        h['unterarm_' + s] = dreh((1, 0, 0), -beugen) @ dreh((0, 1, 0), -v * innen)

    def richte(self, h, s, ober, unter, waffe=None):
        """Arm in feste Richtungen, von der Brust aus gesehen: x von der Körpermitte weg, y hoch, z vor"""
        v = np.array([-1 if s == 'r' else 1, 1, 1])
        q = self.k

        o = von_nach(q['oberarm_' + s].bis - q['oberarm_' + s].von, np.array(ober) * v)
        u = von_nach(q['unterarm_' + s].bis - q['unterarm_' + s].von, np.array(unter) * v)
        h['oberarm_' + s], h['unterarm_' + s] = o, o.T @ u
        if waffe is not None and 'waffe_' + s in q:
            w = von_nach(q['waffe_' + s].bis - q['waffe_' + s].von, np.array(waffe) * v)
            h['waffe_' + s] = u.T @ w

    def fertig(self, h, griff=None):
        """Beidhändige Waffen: die linke Hand hält den Stiel. griff: Stelle am Stiel, sonst dort, wo sie in Ruhe liegt"""
        if 'griff' not in self.fig:
            return h
        ohne = {k: v for k, v in h.items() if k != 'wurzel'}
        lage = stelle(list(self.k.values()), ohne)
        q, o, u = self.k['waffe_r'], self.k['oberarm_l'], self.k['unterarm_l']
        r, t = lage['waffe_r']
        ziel = r @ (u.bis if griff is None else q.von + (q.bis - q.von) * griff) + t
        r, t = lage['brust']
        schulter = r @ o.von + t
        elle, ziel = beuge(
            schulter, np.linalg.norm(o.bis - o.von), np.linalg.norm(u.bis - u.von), ziel, r @ np.array([1.0, -0.6, 0.1])
        )
        h['oberarm_l'], h['unterarm_l'] = ('punkte', schulter, elle), ('punkte', elle, ziel)
        return h

    # ---- Abläufe: p von 0 bis 1 ----
    def steht(self, p):
        a = math.sin(2 * math.pi * p)
        h = {}
        b = self.rumpf(
            h,
            hoch=-0.008 + 0.003 * a,
            quer=0.006 * math.cos(2 * math.pi * p),
            neigen=0.03 + 0.012 * a,
            drehen=0.02 * a,
            kopf=(-0.01 * a, 0.03 * math.cos(2 * math.pi * p)),
        )
        g = self.fig.get('stand', 0.03)
        self.beine(h, b, {'r': (-g, 0, 0, 0), 'l': (g, 0, 0, 0)})
        for s in 'rl':
            self.arm(h, s, 0.02 * a, 0.05 + 0.02 * a, 0.01 * a)
        return self.fertig(h)

    def geht(self, p):
        art, h = self.art, {}
        w = 2 * math.pi * p
        # Das rechte Bein setzt bei 0 auf, das linke eine halbe Runde später
        fuss = {s: gang.fuss((p + o) % 1, art, 1.0) for s, o in (('r', 0), ('l', 0.5))}
        g = math.cos(w - math.pi * art['stand'] * 0.35)  # 1: rechtes Bein vorn
        z = gang.huefte(p, art, 1.0)
        b = self.rumpf(
            h,
            hoch=z,
            vor=art['neigung'] * 0.12,
            quer=-art['wiegen'] * math.sin(w + 0.6),
            neigen=art['neigung'] * 1.25,
            drehen=-g * art['dreh'] * 3.2,
            kippen=art['kipp'] * 1.2 * math.sin(w),
            becken=(g * art['dreh'] * 1.7, art['kipp'] * 0.7 * math.sin(w)),
        )
        self.beine(h, b, {s: (v, y, k, 0) for s, (v, y, k) in fuss.items()})
        ar = self.fig.get('arme', {})
        for s, v in (('r', -g), ('l', g)):
            m = ar.get(s, 1)
            self.arm(h, s, v * art['arm'] * m, (0.35 + 0.45 * max(0, v)) * art['arm'] * 1.3 * m + 0.05, 0.05)
        return self.fertig(h)

    def zuckt(self, p):
        e = 0.9
        h = {}
        b = self.rumpf(
            h, hoch=-0.05 * e, vor=-0.05 * e, neigen=-0.32 * e, drehen=0.35 * e, kippen=0.12 * e, kopf=(-0.25 * e, 0.3 * e)
        )
        self.beine(h, b, {'r': (-0.13 * e, 0, 0, -0.02), 'l': (0.07 * e, 0, 0, 0.02)})
        self.arm(h, 'r', 0.35 * e, 0.6 * e, 0.45 * e)
        self.arm(h, 'l', 0.5 * e, 0.7 * e, 0.4 * e)
        return self.fertig(h)

    def faellt(self, p):
        """Rückwärts zu Boden, am Ende liegt der Körper auf dem Rücken"""
        t = p**1.6
        h = {}
        knick = math.sin(math.pi * min(1, p * 1.15)) if p < 0.87 else 0.0
        b = self.rumpf(
            h,
            hoch=-0.02 - 0.16 * knick,
            vor=-0.06 * knick,
            neigen=-0.12 + 0.5 * knick * (1 - t) - self.fig.get('gebeugt', 0) * t,
            drehen=0.3 * t,
            kippen=0.12,
            kopf=(0.25 * (1 - t) - 0.2 * t, 0.5 * t),
        )
        self.beine(
            h,
            b,
            {
                'r': (0.03 + 0.05 * knick, 0.02 + 0.10 * t, 0.2, -0.05 * t),
                'l': (0.05 - 0.02 * knick, 0.01, 0.5 * t, 0.07 * t),
            },
        )
        weg = math.sin(math.pi * p) * 0.8
        self.arm(h, 'r', 0.3 * weg - 0.1 * t, 0.5 * weg + 0.2, 0.35 + 0.8 * t)
        self.arm(h, 'l', 0.9 * weg - 0.1 * t, 0.5 * weg + 0.5, 0.25 + 0.55 * t)
        for s, v in (('r', -1), ('l', 1)):  # die Waffe fällt flach neben den Körper
            q = self.k.get('waffe_' + s)
            if q is not None:

                r0 = von_nach(
                    q.bis - q.von,
                    (q.bis - q.von) * (1 - t) + np.array([v * 0.9, -0.45, -0.25]) * np.linalg.norm(q.bis - q.von) * t,
                )
                a = h['oberarm_' + s] @ h['unterarm_' + s]
                h['waffe_' + s] = dreh((0, 1, 0), 0) if t < 0.01 else (a.T @ r0 if t > 0.5 else np.eye(3))
        dick = self.fig.get('dick', 0.1) * self.h
        r = dreh((1, 0, 0), -1.5 * t) @ dreh((0, 1, 0), 0.22 * t)
        fuss = np.array([0, self.k['fuss_r'].bis[1], 0])
        h['wurzel'] = (r, fuss - r @ fuss + np.array([0, dick * t, 0.45 * self.h * t]))
        return self.fertig(h)

    def schlag(self, p):
        """p: Schlüsselstellen 0 Beginn, 0.5 der Treffer, 1 Ende"""
        return self.fertig(self.mische(self.fig['hieb'], p), self.fig.get('griff'))

    def mische(self, folge, p):
        """folge: [(p, {rumpf, beine, r, l})], dazwischen weich gemischt"""
        for (a, x), (b, y) in zip(folge, folge[1:]):
            if a <= p <= b:
                break
        t = weich((p - a) / (b - a))
        m = lambda u, v: tuple(np.asarray(u, float) * (1 - t) + np.asarray(v, float) * t)
        h = {}
        ru = {k: x['rumpf'].get(k, 0) for k in set(x['rumpf']) | set(y['rumpf'])}
        ru2 = {k: y['rumpf'].get(k, 0) for k in ru}
        z = lambda q: np.asarray(q if np.ndim(q) else (q, q), float)
        werte = {
            k: tuple(z(ru[k]) * (1 - t) + z(ru2[k]) * t) if k in ('becken', 'kopf') else ru[k] * (1 - t) + ru2[k] * t
            for k in ru
        }
        b = self.rumpf(h, **werte)
        self.beine(h, b, {s: m(x['beine'][s], y['beine'][s]) for s in 'rl'})
        for s in 'rl':
            if s not in x and s not in y:
                self.arm(h, s, 0.1, 0.25, 0.1)
                continue
            q, r = x.get(s) or y[s], y.get(s) or x[s]
            self.richte(h, s, *[m(q[i], r[i]) for i in range(min(len(q), len(r)))])
        return h
