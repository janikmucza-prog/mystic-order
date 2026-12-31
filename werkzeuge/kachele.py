# Macht aus Rohbildern nahtlose Texturen: Rand weg, Helligkeit ausgleichen, Kanten überblenden, Ton setzen.
# Aufruf: python3 werkzeuge/kachele.py entwuerfe/bilder bilder/texturen   (braucht Pillow und numpy)
import sys
import numpy as np
from PIL import Image, ImageFilter

# Name: (Rohbild, Rand in Bildpunkten, Zielgröße, mittlere Helligkeit, Farbanteil, Tönung)
TEXTUREN = {
    'boden-halle': ('boden-halle-1.jpg', 0, 512, 74, 0.35, (1.08, 1.0, 0.9)),
    'mauer-halle': ('mauer-halle-1.jpg', 0, 512, 78, 0.8, (1.04, 1.0, 0.94)),
    'leder': ('leder-1.jpg', 16, 384, 165, 0.3, (1, 1, 1)),
    'tuch': ('tuch-1.jpg', 0, 384, 185, 0.8, (1, 1, 1)),
    'rinde': ('rinde-1.jpg', 0, 384, 170, 0.6, (1, 1, 1)),
    'bronze': ('bronze-1.jpg', 40, 384, 165, 0.7, (1, 1, 1)),
    'eisen': ('eisen-1.jpg', 60, 384, 165, 0.3, (1, 1, 1)),
}


def ueberblende(a, achse, breite):
    """Legt den Überstand am Ende weich auf den Anfang, damit gegenüberliegende Kanten passen."""
    a = np.moveaxis(a, achse, 0)
    n = len(a) - breite
    k = np.linspace(0, 1, breite)[:, None, None]
    aus = a[:n].copy()
    aus[:breite] = a[:breite] * k + a[n:] * (1 - k)
    return np.moveaxis(aus, 0, achse)


def kachele(quelle, rand, groesse, hell, farbe, ton):
    b = Image.open(quelle).convert('RGB')
    b = b.crop((rand, rand, b.width - rand, b.height - rand))
    a = np.asarray(b).astype(float)
    weich = np.asarray(b.convert('L').filter(ImageFilter.GaussianBlur(b.width / 7))).astype(float)
    a *= (weich.mean() / np.maximum(weich, 8))[..., None]
    if rand:
        a = ueberblende(ueberblende(a, 0, b.height // 8), 1, b.width // 8)
    grau = a.mean(-1, keepdims=True)
    a = (grau + (a - grau) * farbe) * np.array(ton)
    a *= hell / a.mean()
    return Image.fromarray(np.clip(a, 0, 255).astype('uint8')).resize((groesse, groesse), Image.LANCZOS)


if __name__ == '__main__':
    von, nach = sys.argv[1:3]
    for name, (datei, *rest) in TEXTUREN.items():
        kachele(f'{von}/{datei}', *rest).save(f'{nach}/{name}.webp', quality=82)
