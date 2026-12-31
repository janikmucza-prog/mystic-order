# Malt den gestellten Körper in einer Richtung: schräg von oben wie im Spiel, warmes Licht links, kühler Schein rechts.
import numpy as np

from raster import blick, mische, normalen, raster

NEIGUNG = np.radians(30)  # so steil schaut das Spiel auf den Boden
FEIN = 3  # Farbtupfer je Bildpunkt und Achse
WARM, KUEHL = np.array([-0.5, 0.62, 0.6]), np.array([0.75, 0.3, -0.58])


def male(v, f, c, azimut, mass, hell=1.0):
    """Ein Bild mit vormultiplizierter Deckung und dem Standpunkt darin. mass: Bildpunkte je Längeneinheit"""
    p, n = blick(v, azimut, NEIGUNG), blick(normalen(v, f), azimut, NEIGUNG)
    q = np.stack([p[:, 0], -p[:, 1], p[:, 2]], 1) * mass * FEIN
    ecke = np.floor(q[:, :2].min(0) / FEIN).astype(int) - 1
    b, h = np.ceil(q[:, :2].max(0) / FEIN).astype(int) + 1 - ecke
    q[:, :2] -= ecke * FEIN
    _, nr, anteil = raster(q, f, b * FEIN, h * FEIN)
    w, da = mische(np.c_[c, n], f, nr, anteil)
    farbe, n = w[..., :3], w[..., 3:]
    # Glühendes leuchtet selbst und bekommt keinen Schatten
    satt, hellste = farbe.max(-1) - farbe.min(-1), farbe.max(-1)
    glut = (np.clip((hellste - 0.8) / 0.2, 0, 1) * np.clip((satt - 0.25) / 0.25, 0, 1))[..., None]
    warm, kuehl = np.clip(n @ WARM, 0, 1)[..., None], np.clip(n @ KUEHL, 0, 1)[..., None]
    o = farbe * ((0.68 + 0.72 * warm) * (1 - glut) + glut) * [1.03, 1.0, 0.95] * hell
    o += kuehl**2 * np.array([0.09, 0.13, 0.19]) * (0.3 + farbe)
    o = np.dstack([o.clip(0, 1) * da[..., None], da])
    return o.reshape(h, FEIN, b, FEIN, 4).mean((1, 3)), -ecke
