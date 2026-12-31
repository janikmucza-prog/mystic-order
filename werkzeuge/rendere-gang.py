# Rendert den Schritt der Wesen, die aus Blender-Modellen stammen, als Raster wie werkzeuge/gehe.py.
# Aufruf im Projektordner: python3 werkzeuge/rendere-gang.py vorn|hinten   (braucht bpy, numpy und Pillow)
import json
import os
import sys

from PIL import Image

sys.path.insert(0, 'werkzeuge')
from modelle import buehne, wesen  # noqa: E402
from modelle.verzeichnis import WESEN  # noqa: E402

BILDER, SPALTEN = 16, 8
DREHUNG = {'vorn': 20, 'hinten': 250}
NAME, SCHRITT = 'rippenspinne', wesen.SCHRITT


def baue(ansicht):
    ordner = 'bilder/figuren/'
    _, weite, mitte = WESEN[NAME]
    bilder, roh = [], f'{ordner}{NAME}-{ansicht}-phase.webp'
    for k in range(BILDER):
        buehne.leere()
        wesen.rippenspinne(False, k / BILDER)
        m = buehne.rendere(roh, weite, mitte, proben=20, drehe=DREHUNG[ansicht])
        im = Image.open(roh).convert('RGBA').copy()
        # Standpunkt im zugeschnittenen Bild
        bilder.append((im, round(m['fuss'] * im.height), round(im.height * (1 - m['unten']))))
    os.remove(roh)
    links = max(f for _, f, _ in bilder)
    oben = max(s for _, _, s in bilder)
    b = links + max(i.width - f for i, f, _ in bilder)
    h = oben + max(i.height - s for i, _, s in bilder)
    blatt = Image.new('RGBA', (b * SPALTEN, h * (BILDER // SPALTEN)))
    for k, (im, f, s) in enumerate(bilder):
        blatt.paste(im, (k % SPALTEN * b + links - f, k // SPALTEN * h + oben - s))
    blatt.save(f'{ordner}{NAME}-geht-{ansicht}.webp', quality=86)
    return [b, h, links, h - oben]


if __name__ == '__main__':
    datei = 'bilder/figuren/masse.json'
    koerper = Image.open(f'bilder/figuren/{NAME}-vorn.webp').height
    werte = [round(v / koerper, 4) for v in baue(sys.argv[1])]
    masse = json.load(open(datei))
    geht = masse[NAME].setdefault('geht', {})
    geht[sys.argv[1]] = werte
    geht['weite'] = round(SCHRITT * buehne.FELD * buehne.SCHARF / koerper, 3)
    with open(datei, 'w') as d:
        d.write('{\n' + ',\n'.join(f'  "{k}": {json.dumps(masse[k])}' for k in sorted(masse)) + '\n}\n')
