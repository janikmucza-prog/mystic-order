# Stellt gemalte Figuren und Objekte frei und schreibt ihre Maße für das Spiel nach entwuerfe/figuren/malerei/masse.json.
# Aufruf: python3 werkzeuge/freistellen.py   (braucht rembg, Pillow, numpy, scipy)
import json
import os

import numpy as np
from PIL import Image
from rembg import new_session, remove
from scipy import ndimage as nd

ROH = 'entwuerfe/bilder/'
# Name: (Vorderbild, Rückenbild, Angriffsbild, Blickrichtung im Vorderbild (-1 links), Höhe Angriffsbild zu Körper, schwebende Teile)
FIGUREN = {
    'glockenschmied': ('3', 'hinten-1', 'schlag-1', -1, 1.27, False),
    'gezeitenruferin': ('2', 'hinten-1', 'schlag-1', -1, 1.05, True),
    'dornenjaeger': ('3', 'hinten-1', 'schlag-21', -1, 1.0, False),
    'schwarmhirte': ('2', 'hinten-1', 'schlag-1', -1, 1.0, True),
    'spiegeltaenzer': ('3', 'hinten-1', 'schlag-1', -1, 1.06, False),
    'sternenleser': ('2', 'hinten-1', 'schlag-1', -1, 1.0, True),
    'ritter': ('1', 'hinten-1', 'schlag-1', -1, 1.2, False),
    'krustling': ('1', 'hinten-1', 'schlag-1', 1, 1.0, False),
    'salzbrecher': ('2', 'hinten-1', 'schlag-1', -1, 1.05, False),
    'netzfischer': ('2', 'hinten-1', 'schlag-1', 1, 1.18, False),
    'siegelbinder': ('1', 'hinten-21', 'schlag-1', 1, 1.0, False),
    'schlickkriecher': ('2', 'hinten-1', 'schlag-1', -1, 1.9, False),
    'skelett': ('2', 'hinten-1', 'schlag-1', -1, 1.22, False),
    'kobold': ('2', 'hinten-1', 'schlag-1', 1, 1.05, False),
    'brocken': ('2', 'hinten-1', 'schlag-1', 1, 1.02, False),
    'mutter-lauge': ('2', 'hinten-1', 'schlag-1', 1, 1.1, False),
}
OBJEKTE = ['fass', 'saeule', 'salzhaufen', 'reuse', 'wrack', 'siegelstein', 'treppe', 'fackel']


def schwebendes(im):
    """Kugeln, Steine und Laternen neben der Figur: Unterschied zum glatten Hintergrund."""
    klein = np.asarray(im.resize((96, 96 * im.height // im.width)))
    grund = np.stack([nd.median_filter(klein[..., c], 31) for c in range(3)], -1)
    grund = np.asarray(Image.fromarray(grund).resize(im.size, Image.BICUBIC)).astype(float)
    m = np.abs(np.asarray(im).astype(float) - grund).max(-1) > 26
    m = nd.binary_opening(nd.binary_fill_holes(nd.binary_closing(m, iterations=3)), iterations=2)
    m[int(im.height * 0.55) :] = False
    return nd.gaussian_filter(m.astype(float), 1.1)


def stelle_frei(sitzung, quelle, ziel, hoehe, schwebt=False):
    im = Image.open(quelle).convert('RGB')
    a = np.asarray(remove(im, session=sitzung, only_mask=True)).astype(float) / 255
    if schwebt:
        a = np.maximum(a, schwebendes(im))
    a = np.clip((a - 0.12) / 0.8, 0, 1)
    aus = im.convert('RGBA')
    aus.putalpha(Image.fromarray((a * 255).astype('uint8')))
    aus = aus.crop(aus.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox())
    aus.thumbnail((hoehe * 2, hoehe), Image.LANCZOS)
    aus.save(ziel, quality=86)
    fuss = np.asarray(aus.getchannel('A'))[-max(4, aus.height // 8) :].sum(0)
    return [aus.width, aus.height, round(float((fuss * np.arange(aus.width)).sum() / fuss.sum()))]


if __name__ == '__main__':
    os.makedirs('entwuerfe/figuren/malerei', exist_ok=True)
    os.makedirs('bilder/objekte', exist_ok=True)
    sitzung = new_session('isnet-general-use')
    # Einträge anderer Werkzeuge (rendere.py) bleiben stehen
    masse = json.load(open('entwuerfe/figuren/malerei/masse.json')) if os.path.exists('entwuerfe/figuren/malerei/masse.json') else {}
    objekte = json.load(open('bilder/objekte/masse.json')) if os.path.exists('bilder/objekte/masse.json') else {}
    for name, (vorn, hinten, schlag, blick, mehr, schwebt) in FIGUREN.items():
        masse[name] = {'blick': blick}
        for ansicht, nr, faktor in (('vorn', vorn, 1), ('hinten', hinten, 1), ('schlag', schlag, mehr)):
            b, h, fuss = stelle_frei(sitzung, f'{ROH}{name}-{nr}.jpg', f'entwuerfe/figuren/malerei/{name}-{ansicht}.webp', 340, schwebt)
            # Breite, Höhe und Fußmitte in Körperhöhen, damit alle Ansichten gleich groß wirken
            masse[name][ansicht] = [round(b / h * faktor, 3), faktor, round(fuss / h * faktor, 3)]
    for name in OBJEKTE:
        b, h, fuss = stelle_frei(sitzung, f'{ROH}{name}-1.jpg', f'bilder/objekte/{name}.webp', 300)
        # Höhe in der Welt und Anteil unter dem Standpunkt sind Augenmaß und bleiben, wenn sie schon eingetragen sind
        alt = objekte.get(name, {'hoehe': 90, 'unten': 0.2})
        objekte[name] = {**alt, 'breite': round(b / h, 3), 'fuss': round(b / h / 2, 3)}
    for datei, alle in (('entwuerfe/figuren/malerei/masse.json', masse), ('bilder/objekte/masse.json', objekte)):
        with open(datei, 'w') as f:
            f.write('{\n' + ',\n'.join(f'  "{k}": {json.dumps(alle[k])}' for k in sorted(alle)) + '\n}\n')
