# Der Bewegungsablauf eines Schritts in 3D: Fußweg, Hüfte und Knie, danach auf den schrägen Blick des Spiels gelegt.
# Alle Längen in Bildpunkten des Figurenbilds. phase läuft von 0 bis 1 über einen Doppelschritt.
import math

import numpy as np

# weite: Weg je Doppelschritt in Körperhöhen, stand: Anteil mit Bodenkontakt, hub: Fußhöhe im Schwung,
# tief/feder: Lage und Federn der Hüfte, neigung: Oberkörper nach vorn (Bogenmaß), arm: Armschwung, wiegen: seitlich
# dreh: Schultern gegen die Hüfte gedreht, kipp: Schultern auf und ab
ARTEN = {
    'rennen': dict(weite=1.12, stand=0.36, hub=0.13, tief=0.058, feder=-0.026, neigung=0.13, arm=0.85, wiegen=0.015, dreh=0.075, kipp=0.05),
    'eilen': dict(weite=1.0, stand=0.42, hub=0.05, tief=0.045, feder=-0.02, neigung=0.09, arm=0.45, wiegen=0.014, dreh=0.05, kipp=0.035),
    'gehen': dict(weite=0.74, stand=0.6, hub=0.07, tief=0.032, feder=0.017, neigung=0.07, arm=0.5, wiegen=0.022, dreh=0.055, kipp=0.045),
    'stapfen': dict(weite=0.6, stand=0.62, hub=0.09, tief=0.04, feder=0.026, neigung=0.05, arm=0.35, wiegen=0.045, dreh=0.07, kipp=0.075),
    'krabbeln': dict(weite=0.62, stand=0.55, hub=0.1, tief=0.0, feder=0.014, neigung=0.0, arm=0, wiegen=0.012, dreh=0.035, kipp=0.0),
}


def _kurve(u, punkte):
    return float(np.interp(u, [p[0] for p in punkte], [p[1] for p in punkte]))


def fuss(phase, art, h):
    """Knöchel (vor, hoch) und Neigung des Fußes. Am Boden wandert er genau mit der Landschaft zurück."""
    a = art['weite'] * h * art['stand'] / 2
    ab = 0.045 * h
    if phase < art['stand']:
        u = phase / art['stand']
        return a * (1 - 2 * u), ab * max(0, (u - 0.6) / 0.4) ** 2, _kurve(u, [(0, 0.2), (0.15, 0), (0.6, 0), (1, -0.7)])
    u = (phase - art['stand']) / (1 - art['stand'])
    hoch = ab * (1 - u) ** 2 + art['hub'] * h * math.sin(math.pi * u**0.75)
    return -a * math.cos(math.pi * u), hoch, _kurve(u, [(0, -0.7), (0.25, -0.9), (0.7, 0.05), (1, 0.2)])


def huefte(phase, art, h):
    return -art['tief'] * h + art['feder'] * h * math.cos(4 * math.pi * (phase - art['stand'] / 2))


def bein(phase, art, h, l1, l2, zeh, phase_koerper):
    """Verschiebung von Hüfte, Knie, Knöchel und Zehen gegenüber dem ruhigen Stand, je (vor, hoch)."""
    z = huefte(phase_koerper, art, h)
    vor, hoch, winkel = fuss(phase % 1, art, h)
    hx, hy = 0.0, l1 + l2 + z
    dx, dy = vor - hx, hoch - hy
    d = max(1e-3, math.hypot(dx, dy))
    r = min(d, (l1 + l2) * 0.999)
    # Knie: Schnittpunkt der beiden Knochen, immer nach vorn gebeugt
    a = (l1 * l1 - l2 * l2 + r * r) / (2 * r) * d / r
    b = math.sqrt(max(0, l1 * l1 - ((l1 * l1 - l2 * l2 + r * r) / (2 * r)) ** 2))
    kx, ky = hx + dx / d * a - dy / d * b, hy + dy / d * a + dx / d * b
    return np.array([
        (0, z),
        (kx, ky - l2),
        (vor, hoch),
        (vor + zeh * (math.cos(winkel) - 1), hoch + zeh * math.sin(winkel)),
    ])


def aufs_bild(v, blick, vorn):
    """(vor, hoch) -> Verschiebung im Bild. Die Figuren laufen im Spiel schräg über den Schirm."""
    v = np.atleast_2d(v)
    return np.stack([v[:, 0] * 0.707 * blick, v[:, 0] * (0.354 if vorn else -0.354) - v[:, 1]], 1)
