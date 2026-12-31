# Modelle im Inneren des gebundenen Wesens: Rippen, Fleischknollen, Dorn.
import math
import random

from .formen import klumpen, rohr, stoff, zufall


def knochen():
    return stoff((0.46, 0.4, 0.29), rau=0.55, relief=0.7, schmutz=(0.13, 0.05, 0.03), anteil=0.8, haut=0.1)


def fleisch(ton=(0.17, 0.028, 0.026), nass=0.45):
    return stoff(ton, rau=0.35, relief=0.9, schmutz=(0.07, 0.008, 0.015), anteil=1.0, nass=nass, haut=0.2, korn=5)


def rippe(samen=1, hoehe=2.9):
    """Zwei Rippen, die sich über den Weg krümmen."""
    random.seed(samen)
    k, f = knochen(), fleisch()
    for v, h in ((-0.35, hoehe), (0.35, hoehe * 0.86)):
        x, y = v * 0.75, -v * 0.75
        rohr([(x, y, -0.2), (x - 0.42, y - 0.42, h * 0.4), (x - 0.35, y - 0.35, h * 0.85), (x + 0.3, y + 0.3, h * 1.02), (x + 0.75, y + 0.75, h * 0.85)], [0.19, 0.15, 0.12, 0.08, 0.008], k)
        klumpen((x, y, 0.05), (0.36, 0.36, 0.3), f, 0.4, 1.6, v * 9)
        for _ in range(5):
            a = zufall(0, math.tau)
            rohr([(x, y, zufall(0.3, 0.8)), (x + math.cos(a) * 0.3, y + math.sin(a) * 0.3, 0.2), (x + math.cos(a) * 0.7, y + math.sin(a) * 0.7, -0.05)], [0.03, 0.045, 0.02], f, 3)


def knolle(samen=1):
    random.seed(samen)
    f, g = fleisch(), stoff((0.42, 0.05, 0.012), glut=0.5, anteil=0.95, nass=1, haut=0.2, schmutz=(0.1, 0.0, 0.0))
    for _ in range(9):
        a, d, r = zufall(0, math.tau), zufall(0, 0.45), zufall(0.14, 0.32)
        klumpen((math.cos(a) * d, math.sin(a) * d, r * 0.8), (r, r, r * 1.2), g if random.random() < 0.35 else f, 0.25, 2, zufall(0, 90))
    for _ in range(8):
        a = zufall(0, math.tau)
        rohr([(0, 0, 0.25), (math.cos(a) * 0.45, math.sin(a) * 0.45, 0.12), (math.cos(a + 0.4) * 0.95, math.sin(a + 0.4) * 0.95, -0.03)], [0.09, 0.06, 0.015], f, 4)


def dorn():
    """Knochendorne, die im Takt des Herzens aus dem Boden stoßen."""
    random.seed(4)
    k = knochen()
    for i in range(7):
        a, d = i * 2.4, 0.08 + i * 0.05
        x, y, h = math.cos(a) * d, math.sin(a) * d, zufall(0.6, 1.25)
        rohr([(x, y, -0.1), (x * 1.3, y * 1.3, h * 0.6), (x * 2.2, y * 2.2, h)], [0.085, 0.055, 0.004], k)
