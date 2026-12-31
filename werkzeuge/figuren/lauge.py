# Mutter Lauge: geht wie ein Zweibeiner, stürzt aber nicht, sondern sackt zusammen und zerfließt in ihrer eigenen Lache.
import math

import numpy as np

from pose import dreher
from zweibeiner import Zweibeiner, weich


class Laugenherrin(Zweibeiner):
    boden = 0.012  # was darunter gerät, liegt flach in der Lache

    def faellt(self, p):
        t = weich(p)
        h = {}
        b = self.rumpf(
            h, neigen=0.45 * math.sin(math.pi * p) + 0.1 * t, drehen=0.35 * t, kippen=0.2 * t, kopf=(0.5 * t, 0.3 * t)
        )
        self.beine(h, b, {'r': (-0.02, 0, 0, 0), 'l': (0.03, 0, 0, 0)})
        self.arm(h, 'r', 0.5 * t, 0.9 * t, 0.7 * t)
        self.arm(h, 'l', 0.2 * t, 0.5 * t, 0.9 * t)
        r, weg = dreher(0.12 * t, 0, 0.16 * t), np.array([0, -0.68 * self.h * t, 0.03 * self.h * t])
        h['wurzel'] = (r, weg)
        h['lache'] = ('lage', r.T, -r.T @ weg)  # bleibt liegen
        return h
