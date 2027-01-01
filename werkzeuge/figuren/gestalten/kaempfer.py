# Die Kämpfer unter den Klassen und der Ritter. Alle Felder erklärt bausteine.py.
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
    'glockenschmied': dict(
        gelenke=dict(becken=(0, -0.15, -0.1), huefte=(0, 0.02, -0.1), taille=(0, 0.22, -0.1), nacken=(-0.02, 0.6, -0.08), scheitel=(-0.03, 0.93, 0.0),
            schulter_r=(-0.3, 0.5, -0.24), ellbogen_r=(-0.43, 0.18, -0.3), hand_r=(-0.49, -0.08, -0.06), kopf_h=(0.45, -0.3, 0.52),
            schulter_l=(0.29, 0.5, -0.02), ellbogen_l=(0.37, 0.2, 0.2), hand_l=(0.06, -0.12, 0.28),
            hueft_r=(-0.15, -0.2), knie_r=(-0.25, -0.5), knoechel_r=(-0.25, -0.82), zeh_r=(-0.35, -0.92),
            hueft_l=(0.15, -0.2), knie_l=(0.27, -0.5), knoechel_l=(0.38, -0.82), zeh_l=(0.42, -0.92)),
        knochen=mensch([('waffe_r', 'unterarm_r', 'hand_r', 'kopf_h', dict(starr=True, raum=[((-0.62, -0.09, -0.14), (0.3, -0.21, 0.42), 0.036), ((-0.65, -0.36), (-0.3, -0.12), (-0.2, 0.08)), ((0.25, 0.6), (-0.46, -0.15), (0.36, 1))]))],
            {'brust': [((0.2, 0.7), (0.55, 1), (-1, -0.1)), ((0.38, 0.7), (0.5, 1), (-1, 0.1))], 'huefte': None}),
        farbe=[(((0.24, 0.6), (-0.12, 0.32), (-0.7, -0.3)), (0.11, 0.08, 0.06))],
        griff=0.42, wesen=Zweibeiner, gang='rennen', anders=dict(weite=0.95), hieb=hiebe.HAMMER, arme=dict(r=0.25), hoch=205, zahl=dict(geht=12)),
    'spiegeltaenzer': dict(
        gelenke=dict(becken=(0, -0.05), huefte=(0, 0.1), taille=(0, 0.28), nacken=(0, 0.64, -0.02), scheitel=(0, 0.93, 0.02),
            schulter_r=(-0.17, 0.5, -0.1), ellbogen_r=(-0.23, 0.22), hand_r=(-0.31, -0.06), spitze_r=(-0.49, -0.7),
            schulter_l=(0.17, 0.5, -0.1), ellbogen_l=(0.24, 0.22), hand_l=(0.31, -0.05), spitze_l=(0.49, -0.68),
            hueft_r=(-0.09, -0.08), knie_r=(-0.11, -0.45), knoechel_r=(-0.12, -0.83), zeh_r=(-0.17, -0.92),
            hueft_l=(0.1, -0.08), knie_l=(0.18, -0.45), knoechel_l=(0.23, -0.83), zeh_l=(0.25, -0.92)),
        knochen=mensch([('waffe_r', 'unterarm_r', 'hand_r', 'spitze_r', dict(raum=[((-0.31, -0.06, -0.14), (-0.51, -0.74, 0.22), 0.055)])),
                        ('waffe_l', 'unterarm_l', 'hand_l', 'spitze_l', dict(raum=[((0.31, -0.05, 0.02), (0.51, -0.71, 0.38), 0.055)]))]),
        wesen=Zweibeiner, gang='rennen', hieb=hiebe.DOPPEL, arme=dict(r=0.55, l=0.55), hoch=205, zahl=dict(geht=12), hell=1.45),
    'dornenjaeger': dict(
        gelenke=dict(becken=(-0.09, -0.04), huefte=(-0.09, 0.11), taille=(-0.09, 0.27), nacken=(-0.09, 0.62), scheitel=(-0.1, 0.9),
            schulter_r=(-0.29, 0.52, -0.24), ellbogen_r=(-0.41, 0.25, -0.3), hand_r=(-0.26, 0.11, -0.03), spitze_r=(0.27, 0.01, 0.42),
            schulter_l=(0.12, 0.52, -0.03), ellbogen_l=(0.21, 0.27), hand_l=(0.09, 0.13),
            hueft_r=(-0.18, -0.12), knie_r=(-0.23, -0.42), knoechel_r=(-0.23, -0.82, -0.38), zeh_r=(-0.36, -0.92, -0.26),
            hueft_l=(0.02, -0.12), knie_l=(0.11, -0.42), knoechel_l=(0.18, -0.82, -0.1), zeh_l=(0.22, -0.92, 0.14)),
        knochen=mensch([('waffe_r', 'unterarm_r', 'hand_r', 'spitze_r', dict(raum=[((-0.27, 0.15, 0.0), (0.27, 0.01, 0.42), 0.055), ((0.24, 0.6), (-0.1, 0.45), (0.1, 0.5)), ((-0.6, -0.45), (0.1, 0.3), ALLES)]))]),
        griff=0.45, wesen=Zweibeiner, gang='rennen', hieb=hiebe.SCHUSS, arme=dict(r=0.2)),
}
