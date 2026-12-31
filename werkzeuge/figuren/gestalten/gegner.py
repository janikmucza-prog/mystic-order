# Zweibeinige Gegner. Alle Felder erklärt bausteine.py.
# fmt: off
import hiebe
from gestalten.bausteine import ALLES, mensch
from zweibeiner import Zweibeiner

GEGNER = {
    'skelett': dict(
        gelenke=dict(becken=(0.03, 0.0), huefte=(0.03, 0.12), taille=(0.03, 0.27), nacken=(0.03, 0.62), scheitel=(0.03, 0.93),
            schulter_r=(-0.17, 0.54), ellbogen_r=(-0.27, 0.17), hand_r=(-0.34, -0.04), spitze_r=(-0.57, -0.57),
            schulter_l=(0.24, 0.54), ellbogen_l=(0.29, 0.38), hand_l=(0.33, 0.15), schild_o=(0.38, 0.35), schild_u=(0.45, -0.1),
            hueft_r=(-0.07, 0.0), knie_r=(-0.15, -0.4), knoechel_r=(-0.13, -0.83), zeh_r=(-0.25, -0.92),
            hueft_l=(0.12, 0.0), knie_l=(0.2, -0.38), knoechel_l=(0.25, -0.82), zeh_l=(0.38, -0.92)),
        knochen=mensch([('waffe_r', 'unterarm_r', 'hand_r', 'spitze_r', dict(raum=((-1, -0.28), (-0.66, 0.02), ALLES))),
                        ('waffe_l', 'unterarm_l', 'schild_o', 'schild_u', dict(raum=((0.24, 1), (-0.17, 0.41), ALLES)))]),
        wesen=Zweibeiner, gang='gehen', hieb=hiebe.SCHWERT, arme=dict(l=0.35, r=0.7), hell=1.1),
    'siegelbinder': dict(
        gelenke=dict(becken=(0.01, -0.12, -0.05), huefte=(0.01, -0.02, -0.05), taille=(0.01, 0.1, -0.05), nacken=(0.01, 0.37, -0.06), scheitel=(0.01, 0.6, -0.05),
            schulter_r=(-0.15, 0.27, -0.12), ellbogen_r=(-0.28, 0.06, 0.0), hand_r=(-0.36, 0.22, 0.25),
            schulter_l=(0.17, 0.27, -0.12), ellbogen_l=(0.3, 0.06, 0.02), hand_l=(0.34, 0.22, 0.22),
            hueft_r=(-0.08, -0.14, -0.05), knie_r=(-0.13, -0.48, -0.04), knoechel_r=(-0.16, -0.86, -0.1), zeh_r=(-0.24, -0.93, 0.08),
            hueft_l=(0.1, -0.14, -0.05), knie_l=(0.14, -0.48, -0.04), knoechel_l=(0.18, -0.86, -0.1), zeh_l=(0.25, -0.93, 0.08)),
        knochen=mensch(fest={'brust': [(ALLES, (0.64, 1), ALLES), ((-0.18, 0.8, -0.2), (-0.19, -0.68, -0.21), 0.035), ((0.21, 0.8, -0.2), (0.22, -0.68, -0.21), 0.035)]}),
        robe=0.6, wesen=Zweibeiner, gang='gehen', anders=dict(weite=0.55, hub=0.04), hieb=hiebe.ZAUBER, arme=dict(r=0.3, l=0.3), hell=0.85),
    'netzfischer': dict(
        gelenke=dict(becken=(0.07, 0.0, -0.05), huefte=(0.07, 0.15), taille=(0.08, 0.33), nacken=(0.1, 0.7, 0.0), scheitel=(0.32, 0.88, 0.1),
            schulter_r=(-0.1, 0.65, 0.0), ellbogen_r=(-0.32, 0.25, -0.1), hand_r=(-0.46, -0.12, 0.03), netz_r=(-0.45, -0.8, 0.05),
            schulter_l=(0.3, 0.6, 0.0), ellbogen_l=(0.38, 0.25), hand_l=(0.46, -0.12, 0.1), netz_l=(0.48, -0.75, 0.1),
            hueft_r=(-0.04, 0.0), knie_r=(-0.09, -0.42), knoechel_r=(-0.08, -0.83, -0.17), zeh_r=(-0.22, -0.93, 0.02),
            hueft_l=(0.2, 0.0), knie_l=(0.23, -0.42), knoechel_l=(0.26, -0.83, -0.05), zeh_l=(0.4, -0.93, 0.15)),
        knochen=mensch([('waffe_r', 'unterarm_r', 'hand_r', 'netz_r', dict(raum=((-1, -0.31), (-0.9, -0.25), ALLES))),
                        ('waffe_l', 'unterarm_l', 'hand_l', 'netz_l', dict(raum=((0.34, 1), (-0.83, -0.23), ALLES)))]),
        wesen=Zweibeiner, gang='gehen', gebeugt=0.2, hieb=hiebe.WURF, arme=dict(r=0.7, l=0.7), hell=1.1),
}
