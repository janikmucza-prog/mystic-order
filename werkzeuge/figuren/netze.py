# Liest aus den geformten Körpern Netze: netze.py name ...   Dünne Wände bleiben erhalten, Hohles wird gefüllt.
import os
import sys

import numpy as np
import torch
from scipy import ndimage
from skimage import measure

from ordner import FORM, NETZ

QUELLE = os.environ['TRIPOSG']
sys.path.insert(0, QUELLE)
from triposg.models.autoencoders import TripoSGVAEModel  # noqa: E402

RAND = 1.005  # halbe Kantenlänge des Würfels um die Figur
GROB, FEIN = 64, 256
HAUT = 1.0  # so weit rückt die Oberfläche nach außen, damit Stoff und Klingen nicht zerreißen
PORTION = 40000


def frager(ki, form):
    """Gibt eine Funktion zurück: Orte -> Abstand zur Oberfläche, innen negativ"""
    z = ki.post_quant(form.float())
    merkmale = z
    for b in ki.decoder.blocks[:-1]:
        merkmale = b(merkmale)

    def frage(orte):
        aus = []
        for i in range(0, len(orte), PORTION):
            q = ki.embedder(torch.tensor(orte[None, i : i + PORTION], dtype=torch.float32))
            with torch.autocast('cpu', torch.bfloat16):
                aus.append(ki.decoder(z, q, merkmale)[0][0, :, 0].float().numpy())
        return np.concatenate(aus)

    return frage


def lies(frage):
    n = GROB
    g = np.linspace(-RAND, RAND, n + 1)
    v = frage(np.stack(np.meshgrid(g, g, g, indexing='ij'), -1).reshape(-1, 3)).reshape(n + 1, n + 1, n + 1)
    while n < FEIN:
        # Alles nahe einer Wand wird genauer nachgefragt, nicht nur, wo innen auf außen trifft: Stoff ist dünner als das Raster
        nah = (ndimage.minimum_filter(v, 3) < (6 if n == GROB else 2.5)) & (ndimage.maximum_filter(v, 3) > -3)
        v = ndimage.zoom(v, (2 * n + 1) / (n + 1), order=1)
        nah = ndimage.zoom(nah.astype('f4'), (2 * n + 1) / (n + 1), order=1) > 0.5
        n *= 2
        v[nah] = frage(np.argwhere(nah) / n * 2 * RAND - RAND)
    v -= HAUT
    teile, _ = ndimage.label(v > 0)
    v[(v > 0) & (teile != teile[0, 0, 0])] = -3  # eingeschlossene Hohlräume füllen
    orte, flaechen, *_ = measure.marching_cubes(v, 0)
    return orte / n * 2 * RAND - RAND, flaechen


if __name__ == '__main__':
    os.makedirs(NETZ, exist_ok=True)
    ki = TripoSGVAEModel.from_pretrained(f'{QUELLE}/gewichte', subfolder='vae', torch_dtype=torch.float32)
    with torch.no_grad():
        for name in sys.argv[1:]:
            v, f = lies(frager(ki, torch.load(f'{FORM}{name}.pt')))
            np.savez_compressed(f'{NETZ}{name}.npz', v=v.astype('f4'), f=f.astype('i4'))
            print(name, len(v), 'Punkte', flush=True)
