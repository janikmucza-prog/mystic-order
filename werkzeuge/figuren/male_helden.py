# Malt die Helden in jedem Kleid nach entwuerfe/bildauftraege.md: FLUX=<Ordner> python male_helden.py vorn|rund [klasse-kleid ...]
# vorn: mit leeren Händen von vorn, daraus formen forme.py und netze.py den Körper. rund: danach Rücken und Seiten, gemalt über
# den geformten Körper. Braucht wie werkzeuge/male-gegenstaende.py torch, diffusers ab 0.37 und rembg.
import gc
import os
import re
import sys

import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

from ansichten import BREIT, HOCH
from gestalten.helden import HELDEN, KLEIDER
from ordner import MALEREI, PROBE

MODELL = os.environ.get('FLUX', 'black-forest-labs/FLUX.2-klein-4B')
SCHIEF = ('glockenschmied',)  # links und rechts verschieden: er trägt die Glocke nur auf einer Schulter
GRAU = (128, 128, 128)
VORN = 'Full body front view, standing upright and symmetrical in a relaxed A-pose, both arms straight and held away from the body at 35 degrees, both hands empty, legs slightly apart, feet visible, '
HINTEN = 'Show the same character from directly behind, rear view: the back of the head and the back of the clothes and armour, the face is not visible. Same A-pose, same size, same framing, same colours, '
HINTERKOPF = {  # sonst setzt der Maler von hinten gern jedem eine Kapuze auf
    'glockenschmied': 'bare head with short black hair',
    'dornenjaeger': 'the brown hood with leaves covers the head',
    'gezeitenruferin': 'no hood, bare head with long straight open black hair falling down the back',
    'schwarmhirte': 'a wide brimmed round straw hat seen from behind sits on top of the olive head cloth, the whole brim is visible',
    'sternenleser': 'no hood, a golden crown sits on long straight grey white hair falling down to the shoulders',
}
SEITE = 'Image 1 is a blurry rough low quality render of a character seen from the side. Repaint it as a sharp finished character with exactly the clothes, armour, colours and materials of image 2. Every piece of cloth, leather and metal keeps exactly its colour and brightness from image 2. Exact side profile like image 1, not turned towards the viewer: one shoulder, one arm in front, nose pointing to the side. Keep the pose and the outline of image 1, '

RUECKEN = {
    'grund': 'Only the clothes seen in front, no armour added, ',
    'harnisch': 'The chain mail covers the whole back, ',
    'platte': 'The dark steel plate armour covers the whole back: a steel back plate from the shoulders to the belt, layered steel shoulder plates and steel plates over the hips, ',
}


def lies_auftraege():
    teil = open('entwuerfe/bildauftraege.md').read().split('## Helden in jedem Kleid')[1].split('\n## ')[0]
    stil = re.search(r'^> (.+)$', teil, re.M)[1]
    zeilen = [[z.strip().strip('`') for z in r.strip('|').split('|')] for r in re.findall(r'^\| `.+\|$', teil, re.M)]
    ruestung = {z[0]: z[1] for z in zeilen if len(z) == 2}
    aus = {}
    for klasse, wer, ohne, eigen, unter in (z for z in zeilen if len(z) == 5):
        for kleid in KLEIDER:
            traegt = f'wearing {eigen}' if kleid == 'grund' else f'now wearing {ruestung[kleid]}, over {unter}'
            aus[f'{klasse}-{kleid}'] = f'{wer[0].upper()}{wer[1:]}, without {ohne}, {traegt}. '
    return aus, stil


def auf_grau(bild):
    """Ein freigestelltes Bild in der Mitte der Malfläche"""
    m = min(HOCH * 0.92 / bild.height, BREIT * 0.92 / bild.width)
    bild = bild.resize((round(bild.width * m), round(bild.height * m)), Image.LANCZOS)
    o = Image.new('RGB', (BREIT, HOCH), GRAU)
    o.paste(bild, ((BREIT - bild.width) // 2, (HOCH - bild.height) // 2), bild)
    return o


def male(auftraege, start):
    """auftraege: [(Ziel, Text, Vorlagen)]"""
    import torch
    from diffusers import Flux2KleinPipeline

    teile = dict(torch_dtype=torch.bfloat16)
    rohr = Flux2KleinPipeline.from_pretrained(MODELL, transformer=None, vae=None, **teile)
    with torch.inference_mode():
        texte = {t: rohr.encode_prompt(t, device='cpu', max_sequence_length=320)[0] for t in {a[1] for a in auftraege}}
    del rohr
    gc.collect()
    rohr = Flux2KleinPipeline.from_pretrained(MODELL, text_encoder=None, tokenizer=None, **teile)
    for ziel, text, vorlagen in auftraege:
        zufall = torch.Generator().manual_seed(start)
        aus = rohr(
            vorlagen,
            prompt_embeds=texte[text],
            width=BREIT,
            height=HOCH,
            num_inference_steps=4,
            guidance_scale=1.0,
            generator=zufall,
        )
        aus.images[0].save(f'{PROBE}{ziel}.png')
        print(ziel, flush=True)


def stelle_frei(sitzung, ziel):
    from rembg import remove

    bild = Image.open(f'{PROBE}{ziel}.png').convert('RGB')
    a = np.asarray(remove(bild, session=sitzung, only_mask=True)).astype(float) / 255
    a = np.clip((a - 0.2) / 0.6, 0, 1)
    teile, n = ndimage.label(a > 0.3)
    gross = ndimage.sum(a > 0.3, teile, range(1, n + 1))
    a[~ndimage.binary_dilation(teile == 1 + int(np.argmax(gross)), iterations=2)] = 0
    bild.putalpha(Image.fromarray((a * 255).astype('u1')))
    bild.save(f'{MALEREI}{ziel}.webp', quality=92)
    if ziel.endswith('-rechts') and ziel.split('-')[0] not in SCHIEF:
        ImageOps.mirror(bild).save(f'{MALEREI}{ziel[:-6]}links.webp', quality=92)


def von_vorn(namen):
    texte, stil = lies_auftraege()
    ref = {k: auf_grau(Image.open(f'{MALEREI}{k}-vorn.webp').convert('RGBA')) for k in HELDEN}
    return [(f'{n}-vorn', texte[n] + VORN + stil, [ref[n.split('-')[0]]]) for n in namen]


def rundherum(namen):
    from ansichten import zeige
    from rundum import grundfarben

    _, stil = lies_auftraege()
    aus = []
    for n in namen:
        vorn = auf_grau(Image.open(f'{MALEREI}{n}-vorn.webp').convert('RGBA'))
        koerper = grundfarben(n)
        kopf = HINTERKOPF.get(n.split('-')[0], 'the head looks the same as in front')
        aus.append((f'{n}-hinten', f'{HINTEN}{RUECKEN[n.split("-")[1]]}{kopf}, {stil}', [vorn]))
        for nr, seite in ((1, 'rechts'), (3, 'links'))[: 1 + (n.split('-')[0] in SCHIEF)]:
            aus.append((f'{n}-{seite}', SEITE + stil, [zeige(*koerper, nr), vorn]))
    return aus


if __name__ == '__main__':
    args = sys.argv[2:]
    start = int(args.pop(args.index('--start') + 1)) if '--start' in args else 1
    namen = [a for a in args if a != '--start'] or [f'{k}-{kleid}' for k in HELDEN for kleid in KLEIDER]
    os.makedirs(PROBE, exist_ok=True)
    alle = (von_vorn if sys.argv[1] == 'vorn' else rundherum)(namen)
    offen = [a for a in alle if not os.path.exists(f'{PROBE}{a[0]}.png')]  # wer neu malen will, löscht das Probebild
    if offen:
        male(offen, start)
    from rembg import new_session

    sitzung = new_session('isnet-general-use')
    for a in alle:
        stelle_frei(sitzung, a[0])
