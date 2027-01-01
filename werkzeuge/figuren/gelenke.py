# Liest die Gelenke eines Helden aus seinem gemalten Bild ab: gelenke.py name ...   Ergebnis: entwuerfe/figuren/gelenke/
# Ein Erkenner (ViTPose, Apache-Lizenz) findet Schultern, Ellbogen, Hände, Hüften, Knie und Knöchel im Bild von vorn.
# knochen_von() rechnet daraus das Skelett im geformten Körper.
import json
import sys

import numpy as np
from PIL import Image

from gestalten.bausteine import mensch
from ordner import GELENKE, MALEREI
from skelett import Knochen, tiefe

ERKENNER = 'usyd-community/vitpose-base-simple'
SEITEN = dict(schulter=(6, 5), ellbogen=(8, 7), gelenk=(10, 9), hueft=(12, 11), knie=(14, 13), knoechel=(16, 15))
HAND = 0.3  # so weit liegt die Faust hinter dem Handgelenk, gegen den Unterarm
RUECKEN = dict(becken=0.06, huefte=0.3, taille=0.6, nacken=1.2)  # Höhe zwischen Hüfte (0) und Schultern (1)


def ausschnitt(name):
    """Das freigestellte Bild von vorn, eng beschnitten"""
    i = Image.open(f'{MALEREI}{name}-vorn.webp').convert('RGBA')
    return i.crop(i.getchannel('A').point(lambda v: 255 * (v > 24)).getbbox())


def erkenne(namen):
    import torch
    from transformers import AutoProcessor, VitPoseForPoseEstimation

    leser, ki = AutoProcessor.from_pretrained(ERKENNER), VitPoseForPoseEstimation.from_pretrained(ERKENNER)
    for name in namen:
        i = ausschnitt(name)
        grund = Image.new('RGB', (i.width + 80, i.height + 80), (128, 128, 128))
        grund.paste(i, (40, 40), i)
        kasten = [[[40, 40, i.width, i.height]]]
        with torch.no_grad():
            aus = ki(**leser(grund, boxes=kasten, return_tensors='pt'))
        fund = leser.post_process_pose_estimation(aus, boxes=kasten)[0][0]
        orte = (fund['keypoints'].numpy() - 40).round(1).tolist()
        sicher = fund['scores'].numpy().round(2).tolist()
        with open(f'{GELENKE}{name}.json', 'w') as datei:
            json.dump(dict(orte=orte, sicher=sicher), datei)
        print(name, 'unsicherste Stelle', min(sicher), flush=True)


def knochen_von(name, v, p):
    """v: Punkte des Körpers, p: ihre Orte im Bild von vorn. Gibt die Gelenke und die Knochen"""
    orte = np.array(json.load(open(f'{GELENKE}{name}.json'))['orte'])
    m = np.linalg.lstsq(np.c_[v, np.ones(len(v))], p[:, :2], rcond=None)[0].T  # Körper -> Bild

    def ort(q):
        x = np.zeros(3)
        for _ in range(4):
            x[:2] = np.linalg.solve(m[:, :2], q - m[:, 2] * x[2] - m[:, 3])
            x[2] = tiefe(v, *x[:2])
        return x

    hoehe = v[:, 1].max() - v[:, 1].min()
    g = {f'{n}_{s}': ort(orte[k[i]]) for n, k in SEITEN.items() for i, s in enumerate('rl')}
    for s in 'rl':
        g['hand_' + s] = g['gelenk_' + s] + HAND * (g['gelenk_' + s] - g['ellbogen_' + s])
        g['spitze_' + s] = g['hand_' + s] + [0, -0.3 * hoehe, 0]
        g['knoechel_' + s][1] = max(g['knoechel_' + s][1], v[:, 1].min() + 0.045 * hoehe)
        g['zeh_' + s] = g['knoechel_' + s] * [1, 0, 1] + [0, v[:, 1].min() + 0.02 * hoehe, 0.085 * hoehe]
    unten, oben = (g['hueft_r'] + g['hueft_l']) / 2, (g['schulter_r'] + g['schulter_l']) / 2
    for n, k in RUECKEN.items():
        g[n] = unten + (oben - unten) * k
        g[n][2] = (unten[2] + oben[2]) / 2
    g['scheitel'] = np.array([ort(orte[0])[0], v[:, 1].max() - 0.02 * hoehe, g['nacken'][2]])
    leer = dict(dick=1e-3)  # die Waffe hat keine Haut, sie kommt erst im Spiel dazu
    waffen = [(f'waffe_{s}', f'unterarm_{s}', f'hand_{s}', f'spitze_{s}', leer) for s in 'rl']
    g['augen'] = np.mean([ort(orte[i]) for i in (1, 2)], 0)
    g['ohren'] = np.array([ort(orte[i]) for i in (3, 4)])
    return g, [Knochen(n, e, g[a], g[b], **(o[0] if o else {})) for n, e, a, b, *o in mensch(waffen)]


if __name__ == '__main__':
    erkenne(sys.argv[1:])
