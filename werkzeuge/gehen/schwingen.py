# Was am Körper nachschwingt: Umhang und Rock im Lauf, dazu Schild, Hände und Traglast, die kein eigener Arm sind.
import math

import numpy as np

from . import lauf


def umhang(y, phase, oben, h, stark, blick, vorn):
    """Stoff unter der Hüfte bleibt hinter der Figur zurück und schlägt von einer Seite zur anderen, der Saum am weitesten."""
    t = np.clip((y - oben) / (h * 0.85 - oben), 0, 1.15)
    w = 2 * math.pi * phase
    zurueck = stark * h * t**1.6 * (0.7 + 0.3 * np.sin(2 * w - 2.2 * t))
    quer = stark * h * 0.75 * t**1.4 * np.sin(w - 2.0 * t - 0.6)
    dx = -zurueck * 0.707 * blick + quer
    dy = zurueck * ((-0.354 if vorn else 0.354) - 0.4)
    return dx, dy


def pendel(x, y, p, phase_bein, phase, h, blick, vorn):
    """p: [x, y, breit, hoch, weg, takt]. takt 1: pendelt gegen das Bein seiner Seite, takt 2: federt bei jedem Schritt nach."""
    mx, my, breit, hoch, weg, takt = p
    nah = np.exp(-((((x - mx) / breit) ** 2 + ((y - my) / hoch) ** 2) ** 1.5))
    if takt == 1:
        schwung = -math.cos(2 * math.pi * phase_bein)
        v = (weg * h * schwung, weg * h * 0.3 * abs(schwung))
    else:
        v = (weg * h * 0.3 * math.sin(2 * math.pi * phase), weg * h * math.cos(4 * math.pi * phase - 1.1))
    dx, dy = lauf.aufs_bild(v, blick, vorn)[0]
    return nah * dx, nah * dy
