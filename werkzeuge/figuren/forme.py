# Formt aus dem gemalten Vorderbild einen Körper: forme.py name ...   Danach netze.py.
# Braucht TripoSG (MIT-Lizenz, github.com/VAST-AI-Research/TripoSG) samt Gewichten von huggingface.co/VAST-AI/TripoSG
# in dem Ordner, den die Umgebungsvariable TRIPOSG nennt. Auf vier Kernen dauert eine Figur etwa vier Minuten.
import os
import sys

import torch
from PIL import Image

from ordner import FORM, MALEREI

QUELLE = os.environ['TRIPOSG']
sys.path.insert(0, QUELLE)
from triposg.pipelines.pipeline_triposg import TripoSGPipeline  # noqa: E402

SCHRITTE, MARKEN, STRENGE, SAAT = 25, 1536, 7.0, 42


class Genug(Exception):
    """Hält die KI an, bevor sie selbst ein grobes Netz liest. Das macht netze.py genauer"""


def lade_bild(pfad):
    i = Image.open(pfad).convert('RGBA')
    i = i.crop(i.getchannel('A').point(lambda v: 255 * (v > 12)).getbbox())
    n = int(max(i.size) * 1.2)
    o = Image.new('RGBA', (n, n), 'white')
    o.alpha_composite(i, ((n - i.width) // 2, (n - i.height) // 2))
    return o.convert('RGB').resize((518, 518), Image.LANCZOS)


def forme(ki, bild):
    halt = {}

    def merke(_, schritt, __, stand):
        halt['form'] = stand['latents']
        if schritt == SCHRITTE - 1:
            raise Genug
        return {}

    try:
        ki(
            image=bild,
            num_inference_steps=SCHRITTE,
            num_tokens=MARKEN,
            guidance_scale=STRENGE,
            generator=torch.Generator().manual_seed(SAAT),
            callback_on_step_end=merke,
        )
    except Genug:
        pass
    return halt['form']


if __name__ == '__main__':
    os.makedirs(FORM, exist_ok=True)
    ki = TripoSGPipeline.from_pretrained(f'{QUELLE}/gewichte', torch_dtype=torch.bfloat16)
    with torch.no_grad():
        for name in sys.argv[1:]:
            torch.save(forme(ki, lade_bild(f'{MALEREI}{name}-vorn.webp')), f'{FORM}{name}.pt')
            print(name, flush=True)
