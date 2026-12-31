# Erzeugt die Schrittbilder aller Figuren aus den stehenden Bildern und den Gelenken in werkzeuge/gehen/gelenke.json.
# Aufruf im Projektordner: python3 werkzeuge/gehe.py [name ...]   (braucht numpy, scipy und Pillow)
# Schreibt bilder/figuren/<name>-geht-{vorn,hinten}.webp (BILDER Phasen im Raster) und den Eintrag geht in masse.json.
import json
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image

sys.path.insert(0, 'werkzeuge')
from gehen.figur import RAND, Figur  # noqa: E402
from gehen.lauf import ARTEN  # noqa: E402

BILDER, SPALTEN = 16, 8
HOCH = 225  # Körperhöhe in den fertigen Bildern
ORDNER = 'bilder/figuren/'


def baue(name, ansicht, g, blick, masse):
    rgba = np.asarray(Image.open(f'{ORDNER}{name}-{ansicht}.webp').convert('RGBA')) / 255.0
    f = Figur(rgba, g, blick, ansicht == 'vorn')
    phasen = [f.bild(k / BILDER) for k in range(BILDER)]
    da = np.max([p[..., 3] for p in phasen], 0) > 0.06
    oben, unten = np.flatnonzero(da.any(1))[[0, -1]]
    links, rechts = np.flatnonzero(da.any(0))[[0, -1]]
    q = HOCH / g.get('hoehe', f.h)
    b, h = round((rechts - links + 1) * q), round((unten - oben + 1) * q)
    blatt = Image.new('RGBA', (b * SPALTEN, h * (BILDER // SPALTEN)))
    for k, p in enumerate(phasen):
        p = p[oben : unten + 1, links : rechts + 1]
        farbe = p[..., :3] / np.maximum(p[..., 3:], 1e-4)
        im = Image.fromarray((np.clip(np.dstack([farbe, p[..., 3]]), 0, 1) * 255).astype('uint8'), 'RGBA')
        blatt.paste(im.resize((b, h), Image.LANCZOS), (k % SPALTEN * b, k // SPALTEN * h))
    blatt.save(f'{ORDNER}{name}-geht-{ansicht}.webp', quality=86)
    # Der Standpunkt bleibt genau dort, wo er im stehenden Bild ist
    h0 = f.h / masse[1]
    fuss = (masse[2] * h0 + RAND - links) / h0
    tief = (unten + 1 - RAND - f.h) / h0 + (masse[3] if len(masse) > 3 else 0.04)
    return name, ansicht, [round(v, 4) for v in ((rechts - links + 1) / h0, (unten - oben + 1) / h0, fuss, tief)]


if __name__ == '__main__':
    gelenke = json.load(open('werkzeuge/gehen/gelenke.json'))
    masse = json.load(open(ORDNER + 'masse.json'))
    nur = sys.argv[1:] or list(gelenke)
    with ProcessPoolExecutor() as pool:
        lauf = [
            pool.submit(baue, n, a, {**{k: v for k, v in gelenke[n].items() if k not in ('vorn', 'hinten')}, **gelenke[n][a]}, masse[n]['blick'], masse[n][a])
            for n in nur
            for a in ('vorn', 'hinten')
        ]
        for l in lauf:
            name, ansicht, werte = l.result()
            geht = masse[name].setdefault('geht', {})
            geht[ansicht] = werte
            art = {**ARTEN.get(gelenke[name]['gang'], {}), **gelenke[name].get('anders', {})}
            geht['weite'] = art.get('weite', 0)
    with open(ORDNER + 'masse.json', 'w') as d:
        d.write('{\n' + ',\n'.join(f'  "{k}": {json.dumps(masse[k])}' for k in sorted(masse)) + '\n}\n')
