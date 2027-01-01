# Wo die Zwischenstände der Figuren liegen. Alle Werkzeuge hier werden im Projektordner gestartet.
import os

import numpy as np

MALEREI = 'entwuerfe/figuren/malerei/'  # gemalte Vorder- und Rückansichten
FORM = 'entwuerfe/figuren/form/'  # geformte Körper, noch als Zahlencode der KI
NETZ = 'entwuerfe/figuren/netz/'  # daraus gelesene Netze, jederzeit neu erzeugbar, nicht im Git
KOERPER = 'entwuerfe/figuren/koerper/'  # fertig bemalte Körper
GELENKE = 'entwuerfe/figuren/gelenke/'  # im Bild von vorn erkannte Gelenke der Helden
RUNDUM = 'entwuerfe/figuren/rundum/'  # Helden mit vier Ansichten, jederzeit neu erzeugbar, nicht im Git
BILDER = 'bilder/figuren/'  # Bilderbögen fürs Spiel
PROBE = 'entwuerfe/figuren/probe/'  # Probeblätter, nicht im Git


def speichere_koerper(name, v, f, c):
    """Knapp gespeichert: Orte auf ein Dreißigtausendstel genau, Farben als Byte"""
    os.makedirs(KOERPER, exist_ok=True)
    mass = float(np.abs(v).max())
    np.savez_compressed(
        f'{KOERPER}{name}.npz',
        mass=mass,
        v=(v / mass * 32000).round().astype('i2'),
        f=f.astype('u4'),
        c=(c.clip(0, 1) * 255).round().astype('u1'),
    )


def lade_koerper(name):
    d = np.load(f'{KOERPER}{name}.npz')
    return d['v'] / 32000 * float(d['mass']), d['f'].astype('i4'), d['c'] / 255
