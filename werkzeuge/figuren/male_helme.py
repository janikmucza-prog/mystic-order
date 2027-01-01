# Malt die Helme von vorn und hinten nach entwuerfe/bildauftraege.md und stellt sie frei. Danach forme.py, netze.py, bemale.py.
# Aufruf und Bedarf wie werkzeuge/male-gegenstaende.py: FLUX=<Ordner> python werkzeuge/figuren/male_helme.py [--start 1]
import importlib.util
import re
import sys

import numpy as np
from PIL import Image

from ordner import MALEREI

plan = importlib.util.spec_from_file_location('gegenstaende', 'werkzeuge/male-gegenstaende.py')
g = importlib.util.module_from_spec(plan)
plan.loader.exec_module(g)


def auftraege():
    teil = open('entwuerfe/bildauftraege.md').read().split('## Helme von vorn und hinten')[1].split('\n## ')[0]
    stil = re.search(r'^> (.+)$', teil, re.M)[1]
    return {n: f'{was}, {stil}' for n, was in re.findall(r'^\| `(.+?)\.png` \| (.+?) \|$', teil, re.M)}


GLATT = dict(helm=0.5, visier=0.34)  # bis zu dieser Höhe ist die Vorderseite glatt, darunter liegen Gesicht oder Sehschlitz


def rueckseite(name, ab):
    """Gleicher Umriss, unten setzt sich gespiegelt das Blech von oben fort"""
    b = np.asarray(Image.open(f'{MALEREI}{name}-vorn.webp').convert('RGBA')).copy()
    da = np.flatnonzero((b[..., 3] > 120).any(1))
    oben, unten = da[0], da[-1]
    linie = int(oben + (unten - oben) * ab)
    for y in range(linie, unten + 1):
        von = max(oben + (linie - oben) // 2, linie - (y - linie) * (linie - oben) // (2 * (unten - linie)) - 1)
        spanne = np.flatnonzero(b[von, :, 3] > 200)
        ziel = np.flatnonzero(b[y, :, 3] > 0)
        if len(spanne) and len(ziel):
            b[y, ziel, :3] = b[von, np.linspace(spanne[3], spanne[-4], len(ziel)).astype(int), :3]
    b[linie - 1 :, :, 3] = np.where(b[linie - 1 :, :, 3] > 60, 255, b[linie - 1 :, :, 3])
    Image.fromarray(b).save(f'{MALEREI}{name}-hinten.webp', quality=90)


if __name__ == '__main__':
    from rembg import new_session

    start = int(sys.argv[2]) if '--start' in sys.argv else 1
    g.auftraege, g.ZIEL = auftraege, MALEREI
    namen = list(auftraege())
    feld = dict.fromkeys(namen, (4, 4))
    g.FORMAT[4, 4] = (512, 512)
    g.male(namen, start, feld)
    sitzung = new_session('isnet-general-use')
    for n in namen:
        g.stelle_frei(sitzung, n, start, feld)
    for name, ab in GLATT.items():
        rueckseite(name, ab)
