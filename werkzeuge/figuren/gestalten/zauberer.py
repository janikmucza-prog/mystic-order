# Die Klassen in langen Roben. Alle Felder erklärt bausteine.py.
# fmt: off
import hiebe
from gestalten.bausteine import ALLES, mensch
from zweibeiner import Zweibeiner

ZAUBERER = {
    'gezeitenruferin': dict(
        gelenke=dict(becken=(0.05, 0.0), huefte=(0.05, 0.15), taille=(0.05, 0.3), nacken=(0.05, 0.66), scheitel=(0.06, 0.93),
            schulter_r=(-0.14, 0.54), ellbogen_r=(-0.27, 0.22, -0.14), hand_r=(-0.33, 0.52, 0.03), kugel=(-0.32, 0.78, 0.12),
            schulter_l=(0.25, 0.54), ellbogen_l=(0.38, 0.22, 0.1), hand_l=(0.26, -0.05, 0.25),
            hueft_r=(-0.04, -0.05), knie_r=(-0.06, -0.45), knoechel_r=(-0.08, -0.85, 0.0), zeh_r=(-0.08, -0.93, 0.14),
            hueft_l=(0.15, -0.05), knie_l=(0.19, -0.45), knoechel_l=(0.22, -0.85, 0.0), zeh_l=(0.22, -0.93, 0.14)),
        knochen=mensch([('waffe_r', 'unterarm_r', 'hand_r', 'kugel', dict(raum=((-0.5, -0.19), (0.63, 1), (0.0, 0.3))))]),
        robe=0.75, wesen=Zweibeiner, gang='eilen', anders=dict(weite=0.8, hub=0.03), hieb=hiebe.ZAUBER, arme=dict(r=0.15)),
    'schwarmhirte': dict(
        gelenke=dict(becken=(0.17, -0.02), huefte=(0.17, 0.12), taille=(0.17, 0.28), nacken=(0.19, 0.62), scheitel=(0.17, 0.92),
            schulter_r=(-0.02, 0.5, -0.12), ellbogen_r=(-0.17, 0.22, -0.1), hand_r=(-0.19, 0.26, 0.23), spitze_r=(-0.33, 0.85, 0.21),
            schulter_l=(0.36, 0.5), ellbogen_l=(0.49, 0.2), hand_l=(0.46, -0.1),
            hueft_r=(0.07, -0.1), knie_r=(0.02, -0.45), knoechel_r=(-0.05, -0.85, -0.16), zeh_r=(-0.12, -0.93, 0.04),
            hueft_l=(0.27, -0.1), knie_l=(0.33, -0.45), knoechel_l=(0.42, -0.85, -0.16), zeh_l=(0.48, -0.93, 0.04)),
        knochen=mensch([('waffe_r', 'unterarm_r', 'hand_r', 'spitze_r', dict(raum=[((-0.03, -0.7, 0.15), (-0.2, 0.25, 0.23), 0.05), ((-0.2, 0.25, 0.23), (-0.35, 0.9, 0.22), 0.07), ((-0.8, -0.27), ALLES, (-0.02, 0.4)), ((-0.4, -0.065), (0.66, 1), (0.1, 0.4))]))],
            {'hals': ((-0.064, 0.45), (0.72, 1), (-0.3, 0.35))}),
        robe=0.6, wesen=Zweibeiner, gang='eilen', anders=dict(weite=0.8, hub=0.03), hieb=hiebe.ZAUBER, arme=dict(r=0.12, l=0.4)),
    'sternenleser': dict(
        gelenke=dict(becken=(0.08, -0.02, -0.18), huefte=(0.08, 0.12, -0.18), taille=(0.08, 0.27, -0.18), nacken=(0.08, 0.55, -0.18), scheitel=(0.06, 0.9, -0.2),
            schulter_r=(-0.05, 0.42, -0.14), ellbogen_r=(-0.12, 0.33, 0.08), hand_r=(-0.17, 0.46, 0.29), kugel=(-0.3, 0.75, 0.15),
            schulter_l=(0.2, 0.42, -0.2), ellbogen_l=(0.3, 0.1), hand_l=(0.32, -0.2),
            hueft_r=(0.0, -0.1, -0.16), knie_r=(-0.02, -0.45, -0.16), knoechel_r=(-0.05, -0.87, -0.08), zeh_r=(-0.1, -0.93, 0.12),
            hueft_l=(0.16, -0.1, -0.18), knie_l=(0.21, -0.45, -0.2), knoechel_l=(0.25, -0.87, -0.25), zeh_l=(0.3, -0.93, -0.06)),
        knochen=mensch([('waffe_r', 'unterarm_r', 'hand_r', 'kugel', dict(raum=((-0.6, -0.17), (0.6, 1), ALLES)))]),
        farbe=[(((-0.25, 0.02), (-0.12, 0.4), (-0.27, 0.03)), (0.035, 0.055, 0.105)), (((-0.25, 0.0), (-0.84, -0.12), ALLES), (0.03, 0.045, 0.09))], hell=1.5,
        robe=0.75, wesen=Zweibeiner, gang='eilen', anders=dict(weite=0.8, hub=0.03), hieb=hiebe.ZAUBER, arme=dict(r=0.12)),
}
