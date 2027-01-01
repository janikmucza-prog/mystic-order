# Wie ein Held hält, was er trägt: je Waffenart Arme im Stand und im Lauf und der passende Schlag.
# Die Haltung, in der die Klasse gemalt ist (eigen), bleibt unverändert, alle anderen richten die Arme neu aus.
import math

import numpy as np

import hiebe
from zweibeiner import Zweibeiner

# Richtungen wie in hiebe.py: Oberarm, Unterarm, Waffe (x vom Körper weg, y hoch, z vor)
LOCKER = ((0.3, -0.95, 0.05), (0.12, -0.85, 0.4), (0, -1, 0.2))
ARME = {
    'eine': dict(r=((0.34, -0.92, -0.08), (0.12, -0.62, 0.75), (0.2, 0.45, 0.9)), l=LOCKER),
    'zwei': dict(r=((0.42, -0.88, 0.0), (-0.42, -0.25, 0.85), (-0.75, 0.62, 0.35)), l=LOCKER),
    'doppel': dict(
        r=((0.34, -0.92, -0.05), (0.16, -0.66, 0.7), (0.3, 0.1, 0.95)),
        l=((0.34, -0.92, -0.05), (0.16, -0.66, 0.7), (0.3, 0.1, 0.95)),
    ),
    'schuss': dict(r=((0.5, -0.8, -0.15), (-0.45, -0.1, 0.85), (-0.35, -0.05, 1)), l=LOCKER),
    'stab': dict(r=((0.34, -0.85, 0.2), (0.1, -0.15, 0.95), (0.05, 1, 0.08)), l=LOCKER),
}
SCHILDARM = ((0.34, -0.9, 0.12), (0.08, -0.35, 0.9), (0, -1, 0))  # trägt den Schild vor der Seite
HIEB = dict(eine=hiebe.SCHWERT, zwei=hiebe.HAMMER, doppel=hiebe.DOPPEL, schuss=hiebe.SCHUSS, stab=hiebe.ZAUBER)
GRIFF = dict(zwei=0.24, schuss=0.17)  # so weit liegt die linke Hand vor der rechten, in Körperhöhen


def schwinge(richtung, w):
    """Dreht eine Richtung nach vorn"""
    x, y, z = richtung
    c, s = math.cos(w), math.sin(w)
    return (x, y * c + z * s, -y * s + z * c)


class Gehalten(Zweibeiner):
    """Ein Zweibeiner mit fremder Waffe oder mit Schild"""

    def __init__(self, knochen, hoehe, fig, haltung, schild, eigen):
        q = {k.name: k for k in knochen}['waffe_r']
        fig = {k: v for k, v in fig.items() if k != 'griff'}
        beide = haltung in GRIFF and not (schild and haltung == 'zwei')
        if beide:
            fig['griff'] = GRIFF[haltung] * hoehe / np.linalg.norm(q.bis - q.von)
        super().__init__(knochen, hoehe, {**fig, 'hieb': HIEB[haltung]})
        self.beide, self.schild = beide, schild
        self.arme = None if eigen and not schild else dict(ARME[haltung])
        if eigen and schild:  # die rechte Hand bleibt, wie sie gemalt ist
            self.arme.pop('r')
        if schild:
            self.arme['l'] = SCHILDARM

    def fertig(self, h, griff=None):
        return super().fertig(h, self.fig.get('griff')) if self.beide else h

    def richte_arme(self, h, schwung=(0, 0), heben=0.0):
        for s, w in zip('rl', schwung):
            if self.arme and s in self.arme:
                o, u, q = self.arme[s]
                self.richte(h, s, schwinge(o, w * 0.8 + heben), schwinge(u, w + heben), schwinge(q, w * 0.5 + heben))
        return self.fertig(h)

    def steht(self, p):
        a = math.sin(2 * math.pi * p)
        return self.richte_arme(super().steht(p), (0.03 * a, 0.03 * a))

    def geht(self, p):
        h = super().geht(p)
        g = math.cos(2 * math.pi * p - math.pi * self.art['stand'] * 0.35) * self.art['arm'] * 0.5
        r = -g * (0.3 if self.beide else 0.7)
        return self.richte_arme(h, (r, g * (0.25 if self.schild else 1)))

    def zuckt(self, p):
        return self.richte_arme(super().zuckt(p), heben=0.35)

    def schlag(self, p):
        h = super().schlag(p)
        if self.schild:
            self.richte(h, 'l', *SCHILDARM)
        return h
