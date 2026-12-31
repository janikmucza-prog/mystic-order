# Bewegungen der Mehrbeiner (Echsen, Ratten, Spinnen): beliebig viele Beine mit eigenem Takt.
# fig['beine']: Name -> { phase (0 bis 1), aussen (Knie nach außen statt nach vorn) }
import math
import numpy as np
from pose import beuge, dreh, dreher
import gang
from zweibeiner import weich


class Krabbler:
    def __init__(self, knochen, hoehe, fig):
        self.k = {k.name: k for k in knochen}
        self.h, self.fig = hoehe, fig
        self.art = {**gang.ARTEN['krabbeln'], **fig.get('anders', {})}

    def baue(
        self, ziele, hoch=0, vor=0, quer=0, neigen=0, drehen=0, kippen=0, kopf=(0, 0), kiefer=0, schwanz=(0, 0), wurzel=None
    ):
        """ziele: Bein -> (vor, hoch, seitlich), Längen in Körperhöhen"""
        h, r = {}, dreher(neigen, drehen, kippen)
        rumpf = self.k['rumpf']
        m = (rumpf.von + rumpf.bis) / 2
        t = m + np.array([quer, hoch, vor]) * self.h - r @ m
        h['rumpf'] = ('lage', r, t)
        if 'kopf' in self.k:
            h['kopf'] = dreher(kopf[0] - neigen * 0.6, kopf[1])
        if 'schwanz' in self.k:
            h['schwanz'] = dreher(schwanz[1], schwanz[0])
        if 'schwanz2' in self.k:
            h['schwanz2'] = dreher(schwanz[1], schwanz[0] * 1.3)
        for n, b in self.fig['beine'].items():
            o, u = self.k[n + '_o'], self.k[n + '_u']
            z = ziele.get(n, (0, 0, 0))
            huefte = r @ o.von + t
            seite = np.sign(o.von[0]) or 1
            ziel = u.bis + np.array([z[2] * seite, z[1], z[0]]) * self.h
            pol = o.bis - (o.von + u.bis) / 2
            knie, ziel = beuge(huefte, np.linalg.norm(o.bis - o.von), np.linalg.norm(u.bis - u.von), ziel, pol)
            h[o.name], h[u.name] = ('punkte', huefte, knie), ('punkte', knie, ziel)
        if wurzel:
            h['wurzel'] = wurzel
        return h

    def steht(self, p):
        a = math.sin(2 * math.pi * p)
        return self.baue(
            {},
            hoch=0.012 * a,
            kopf=(0.04 * a, 0.08 * math.cos(2 * math.pi * p)),
            schwanz=(0.12 * math.cos(2 * math.pi * p), 0),
        )

    def geht(self, p):
        art, w = self.art, 2 * math.pi * p
        ziele = {}
        for n, b in self.fig['beine'].items():
            vor, hoch, _ = gang.fuss((p + b['phase']) % 1, art, 1.0)
            ziele[n] = (vor, max(0, hoch), 0)
        return self.baue(
            ziele,
            hoch=art['feder'] * math.cos(2 * w),
            drehen=art['dreh'] * 2 * math.sin(w),
            kippen=0.03 * math.sin(w),
            kopf=(0.03 * math.sin(2 * w), -art['dreh'] * 2.5 * math.sin(w)),
            schwanz=(0.3 * math.sin(w - 0.8), 0),
        )

    def schlag(self, p):
        """Ducken, zurückziehen, vorschnellen mit erhobenen Vorderbeinen"""
        w = self.fig.get('sprung', 0.45)
        if p < 0.4:
            t = weich(p / 0.4)
            heb = self.fig.get('hebt', 0.35) * t
            return self.baue(
                {n: (0.12 * t, heb, 0.04) for n in self.fig['vorne']},
                hoch=0.04 * t,
                vor=-0.16 * t,
                neigen=-0.3 * t,
                kopf=(-0.3 * t, 0),
            )
        if p <= 0.5:
            t = (p - 0.4) / 0.1
        else:
            t = 1 - weich((p - 0.6) / 0.4) * 0.85
        heb = self.fig.get('hebt', 0.35) * (1 - t) if p <= 0.5 else 0
        return self.baue(
            {n: (0.12 + w * 0.7 * t if p <= 0.5 else w * 0.75 * t, heb, 0) for n in self.fig['vorne']},
            hoch=-0.05 * t,
            vor=w * t if p > 0.5 else -0.16 + (w + 0.16) * t,
            neigen=0.14 * t if p > 0.5 else -0.3 + 0.44 * t,
            kopf=(0.15 * t, 0),
        )

    def zuckt(self, p):
        e = 0.9
        return self.baue(
            {},
            hoch=-0.06 * e,
            vor=-0.12 * e,
            neigen=-0.2 * e,
            drehen=0.2 * e,
            kippen=0.15 * e,
            kopf=(-0.35 * e, 0.4 * e),
            schwanz=(-0.4 * e, 0),
        )

    def faellt(self, p):
        """Rollt um die eigene Mitte auf den Rücken und zieht die Beine an. dick: Höhe der Körpermitte im Liegen"""
        t = weich(p)
        r = dreh((0, 0, 1), -self.fig.get('kippt', 1.75) * t)
        rumpf = self.k['rumpf']
        m = (rumpf.von + rumpf.bis) / 2
        liegt = m * [1, 1 - t, 1] + [0, self.fig.get('dick', 0.2) * self.h * t, 0]
        zieht = self.fig.get('zieht', 1) * t
        ziele = {n: (0.1 * t * (-1) ** i, 0.18 * zieht, -0.25 * zieht) for i, n in enumerate(self.fig['beine'])}
        hop = 0.12 * self.h * math.sin(math.pi * p)
        lage = (r, liegt - r @ m + [0, hop, -0.2 * self.h * t])
        return self.baue(ziele, kopf=(0.25 * t, 0.2 * t), schwanz=(0.3 * t, 0), wurzel=lage)
