# Der Ritter. Alle Felder erklärt bausteine.py.
# fmt: off
import hiebe
from gestalten.bausteine import ALLES, mensch
from zweibeiner import Zweibeiner

KAEMPFER = {
    'ritter': dict(
        gelenke=dict(becken=(-0.05, -0.05), huefte=(-0.05, 0.12), taille=(-0.05, 0.3), nacken=(-0.06, 0.62), scheitel=(-0.06, 0.9),
            schulter_r=(-0.31, 0.5), ellbogen_r=(-0.4, 0.22), hand_r=(-0.41, -0.12), spitze_r=(-0.37, -0.8),
            schulter_l=(0.2, 0.5), ellbogen_l=(0.27, 0.3), hand_l=(0.3, 0.05), schild_o=(0.32, 0.3), schild_u=(0.43, -0.2),
            hueft_r=(-0.17, -0.1), knie_r=(-0.22, -0.42), knoechel_r=(-0.24, -0.82), zeh_r=(-0.31, -0.92, -0.14),
            hueft_l=(0.08, -0.1), knie_l=(0.14, -0.42), knoechel_l=(0.15, -0.82), zeh_l=(0.24, -0.92, -0.14)),
        knochen=mensch([('waffe_r', 'unterarm_r', 'hand_r', 'spitze_r', dict(raum=[((-1, -0.33), (-0.84, -0.13), ALLES), ((-1, -0.29), (-0.24, -0.1), ALLES)])),
                        ('waffe_l', 'unterarm_l', 'schild_o', 'schild_u', dict(raum=((0.2, 1), (-0.34, 0.39), ALLES)))]),
        wesen=Zweibeiner, gang='rennen', hieb=hiebe.SCHWERT, arme=dict(l=0.35, r=0.6)),
}
