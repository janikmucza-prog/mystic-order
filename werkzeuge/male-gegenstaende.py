# Malt die Gegenstände nach entwuerfe/bildauftraege.md und stellt sie frei: bilder/gegenstaende/<name>.webp
# Aufruf: FLUX=<Ordner mit FLUX.2-klein-4B> python werkzeuge/male-gegenstaende.py [--start 1] [name ...]
# Braucht torch, diffusers ab 0.37, rembg. Rechnet ohne Grafikkarte, 16 GB Speicher genügen: erst alle Texte, dann die Bilder.
import gc
import os
import re
import subprocess
import sys

import numpy as np
import torch
from PIL import Image
from scipy import ndimage as nd

MODELL = os.environ.get('FLUX', 'black-forest-labs/FLUX.2-klein-4B')
ROH, ZIEL = 'entwuerfe/bilder/gegenstaende/', 'bilder/gegenstaende/'
KASTEN = 128  # Bildpunkte je Kästchen im fertigen Bild
GESCHLOSSEN = ('schild', 'eisen', 'turm', 'tuer')  # haben keine Löcher, auch wo das Freistellen welche sieht
FORMAT = {
    (1, 1): (512, 512),
    (2, 2): (512, 512),
    (2, 3): (512, 768),
    (1, 3): (320, 896),
    (2, 4): (448, 896),
    (1, 4): (256, 1024),
}
FELDER = """import { GRUND } from './src/daten/gegenstaende.js';
import { EINZIGARTIG } from './src/daten/einzigartig.js';
const f = (a) => (GRUND[a].feld || [1, 1]).join(' ');
for (const a in GRUND) console.log(a, f(a));
for (const e in EINZIGARTIG) console.log(e, f(EINZIGARTIG[e].art));"""


def felder():
    """Größe im Beutel je Gegenstand, gelesen aus den Spieldaten"""
    aus = subprocess.check_output(['node', '--input-type=module', '-e', FELDER], text=True)
    groessen = {n: (int(b), int(h)) for n, b, h in (z.split() for z in aus.splitlines())}
    return groessen | {n: (1, 3) for n in auftraege() if n not in groessen}  # einzelne Klingen


def auftraege():
    ganz = open('entwuerfe/bildauftraege.md').read()
    teil = ''.join(ganz.split(t)[1].split('\n## ')[0] for t in ('## Gegenstände', '## Einzelne Klingen'))
    stil = re.search(r'^> (.+)$', teil, re.M)[1]
    return {n: f'{was}, {stil}' for n, was in re.findall(r'^\| `(.+?)\.png` \| (.+?) \|$', teil, re.M)}


def male(namen, start, feld):
    from diffusers import Flux2KleinPipeline

    texte = auftraege()
    teile = dict(torch_dtype=torch.bfloat16)
    rohr = Flux2KleinPipeline.from_pretrained(MODELL, transformer=None, vae=None, **teile)
    with torch.inference_mode():
        fertig = {n: rohr.encode_prompt(texte[n], device='cpu', max_sequence_length=256)[0] for n in namen}
    del rohr
    gc.collect()
    rohr = Flux2KleinPipeline.from_pretrained(MODELL, text_encoder=None, tokenizer=None, **teile)
    for n in namen:
        b, h = FORMAT[feld[n]]
        zufall = torch.Generator().manual_seed(start)
        bild = rohr(prompt_embeds=fertig[n], width=b, height=h, num_inference_steps=4, guidance_scale=1.0, generator=zufall)
        bild.images[0].save(f'{ROH}{n}-{start}.png')
        print(n, flush=True)


def stelle_frei(sitzung, name, start, feld):
    from rembg import remove

    im = Image.open(f'{ROH}{name}-{start}.png').convert('RGB')
    a = np.asarray(remove(im, session=sitzung, only_mask=True)).astype(float) / 255
    a = np.clip((a - 0.15) / 0.75, 0, 1)
    if name in GESCHLOSSEN:  # jede Zeile ist vom linken bis zum rechten Rand gefüllt
        fest = a > 0.5
        a = np.maximum(a, np.maximum.accumulate(fest, 1) & np.maximum.accumulate(fest[:, ::-1], 1)[:, ::-1])
    teile, n = nd.label(a > 0.3)  # kleine Krümel neben dem Gegenstand fallen weg
    if n > 1:
        gross = nd.sum(a > 0.3, teile, range(1, n + 1))
        weg = [i + 1 for i in range(n) if gross[i] < 0.03 * gross.max()]
        a[nd.binary_dilation(np.isin(teile, weg), iterations=3)] = 0
    aus = im.convert('RGBA')
    aus.putalpha(Image.fromarray((a * 255).astype('uint8')))
    aus = aus.crop(aus.getchannel('A').point(lambda w: 255 if w > 50 else 0).getbbox())
    b, h = (k * KASTEN for k in feld[name])
    k = min(b * 0.94 / aus.width, h * 0.94 / aus.height)
    aus = aus.resize((round(aus.width * k), round(aus.height * k)), Image.LANCZOS)
    blatt = Image.new('RGBA', (b, h))
    blatt.paste(aus, ((b - aus.width) // 2, (h - aus.height) // 2))
    blatt.save(f'{ZIEL}{name}.webp', quality=86)


if __name__ == '__main__':
    args = sys.argv[1:]
    start = int(args.pop(args.index('--start') + 1)) if '--start' in args else 1
    namen = [a for a in args if a != '--start'] or list(auftraege())
    os.makedirs(ROH, exist_ok=True)
    os.makedirs(ZIEL, exist_ok=True)
    feld = felder()
    offen = [n for n in namen if not os.path.exists(f'{ROH}{n}-{start}.png')]
    if offen:
        male(offen, start, feld)
    from rembg import new_session

    sitzung = new_session('isnet-general-use')
    for n in namen:
        stelle_frei(sitzung, n, start, feld)
