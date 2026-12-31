# Bewegungen der Schwebenden und Festgewachsenen: Die Haut selbst weht, bläht sich oder sackt zusammen.
# Jeder Ablauf gibt eine Funktion zurück, die alle Punkte verschiebt.
import math
import numpy as np
from pose import dreh, dreher
from zweibeiner import weich


def _dreh(v, r, m):
    return (v - m) @ r.T + m


class Qualle:
    """Glocke, die sich zusammenzieht und öffnet, Fäden wehen nach"""

    def __init__(self, knochen, hoehe, fig):
        self.h, self.fig = hoehe, fig

    def _weht(self, v, p, puls=0.07, weit=0.0, zurueck=0.0, stark=0.05):
        h, w, ab = self.h, 2 * math.pi * p, self.fig['saum']
        u = v.copy()
        t = np.clip((ab - v[:, 1]) / ab, 0, 1.2)
        rand = np.clip((v[:, 1] - ab) / (h - ab), 0, 1)
        g = 1 + puls * np.sin(w) * (1 - rand) ** 0.5
        u[:, [0, 2]] *= (g * (1 + weit * t))[:, None]
        u[:, 1] += h * 0.03 * -np.sin(w) * rand
        u[:, 0] += stark * h * t**1.3 * np.sin(w - 4 * t + 5 * v[:, 2] / h)
        u[:, 2] += stark * h * t**1.3 * np.cos(w - 4 * t + 5 * v[:, 0] / h) - zurueck * h * t**1.4
        return u

    def steht(self, p):
        return lambda v: self._weht(v, p)

    def geht(self, p):
        return lambda v: _dreh(self._weht(v, p, 0.1, zurueck=0.3), dreher(0.16), np.array([0, self.fig['saum'], 0]))

    def schlag(self, p):
        a = weich(p / 0.42) if p < 0.44 else 1 - weich((p - 0.44) / 0.06)
        b = 0 if p < 0.44 else weich((p - 0.44) / 0.06) * (1 - weich((p - 0.6) / 0.4))

        def f(v):
            u = self._weht(v, p * 0.5, 0.05, weit=-0.4 * a + 1.5 * b)
            t = np.clip((self.fig['saum'] - v[:, 1]) / self.fig['saum'], 0, 1.2)
            u[:, 2] += self.h * (0.75 * b * t - 0.3 * a * t)
            u[:, 1] += self.h * 0.35 * b * t
            return _dreh(u, dreher(-0.25 * a - 0.35 * b), np.array([0, self.h * 0.7, 0]))

        return f

    def zuckt(self, p):
        e = 0.9
        return lambda v: _dreh(
            self._weht(v, 0.2, 0.2 * e, zurueck=-0.4 * e), dreher(-0.45 * e, 0.3 * e), np.array([0, self.fig['saum'], 0])
        ) - [0, 0, 0.1 * e * self.h]

    def faellt(self, p):
        """Sinkt und fällt am Boden in sich zusammen"""
        t = weich(p)

        def f(v):
            u = self._weht(v, 0.3, 0.05, weit=0.5 * t)
            tief = self.fig.get('flach', 0.24)
            u[:, 1] = u[:, 1] * (1 - t) + t * (
                np.maximum(0, v[:, 1] - self.fig['saum']) * tief * 1.8 + 0.03 * self.h + 0.02 * np.sin(v[:, 0] * 30)
            )
            u[:, [0, 2]] *= 1 + 0.35 * t
            return u

        return f


class Geist(Qualle):
    """Lumpengestalt: Der Saum weht, Arme und Laterne bewegen sich mit"""

    def _arme(self, v, u, heb, vor=0):
        for s in (-1, 1):
            m = np.array([s * self.fig['schulter'][0], self.fig['schulter'][1], 0])
            g = (
                weich((np.abs(v[:, 0]) - self.fig['arm_ab']) / 0.12)
                * (np.sign(v[:, 0]) == s)
                * (v[:, 1] > self.fig['arm_tief'])
                * (v[:, 1] < self.fig['schulter'][1] + 0.1)
            )
            if 'arm_vor' in self.fig:
                g = np.maximum(
                    g,
                    weich((v[:, 2] - self.fig['arm_vor']) / 0.1)
                    * (np.sign(v[:, 0]) == s)
                    * (v[:, 1] > self.fig['arm_tief'])
                    * (v[:, 1] < self.fig['schulter'][1]),
                )
            z = _dreh(u, dreh((1, 0, 0), -heb) @ dreh((0, 1, 0), 0), m)
            u = u * (1 - g[:, None]) + z * g[:, None]
        return u

    def steht(self, p):
        return lambda v: self._arme(v, self._weht(v, p, 0.015, stark=0.035), 0.08 * math.sin(2 * math.pi * p))

    def geht(self, p):
        return lambda v: _dreh(
            self._arme(v, self._weht(v, p, 0.02, zurueck=0.22, stark=0.05), 0.25 + 0.1 * math.sin(2 * math.pi * p)),
            dreher(0.2),
            np.array([0, self.fig['saum'], 0]),
        )

    def schlag(self, p):
        if p < 0.44:
            heb, lehn = 1.5 * weich(p / 0.4), -0.28 * weich(p / 0.4)
        elif p <= 0.5:
            heb, lehn = 1.5 - 0.75 * (p - 0.44) / 0.06, -0.28 + 0.68 * (p - 0.44) / 0.06
        else:
            heb, lehn = 0.75 * (1 - weich((p - 0.6) / 0.4)), 0.4 * (1 - weich((p - 0.6) / 0.4))
        return lambda v: _dreh(
            self._arme(v, self._weht(v, p, 0.02, zurueck=lehn), heb), dreher(lehn), np.array([0, self.fig['saum'] * 0.6, 0])
        )

    def zuckt(self, p):
        e = 0.9
        return lambda v: _dreh(
            self._arme(v, self._weht(v, 0.2, 0, zurueck=-0.3 * e), 0.6 * e),
            dreher(-0.4 * e, 0.3 * e),
            np.array([0, self.fig['saum'] * 0.5, 0]),
        )
