# Tiere und Ungetüme. Alle Felder erklärt bausteine.py.
# fmt: off
import hiebe
from gestalten.bausteine import ALLES, beine, mensch
from krabbler import Krabbler
from lauge import Laugenherrin
from zweibeiner import Zweibeiner

BESTIEN = {
    'kobold': dict(
        gelenke=dict(becken=(0, -0.02, -0.3), huefte=(0, 0.12, -0.22), taille=(0, 0.28, -0.05), nacken=(0, 0.5, 0.3), scheitel=(0, 0.62, 0.8),
            schulter_r=(-0.27, 0.45, 0.15), ellbogen_r=(-0.6, 0.16, 0.1), hand_r=(-0.73, -0.12, 0.28),
            schulter_l=(0.27, 0.45, 0.15), ellbogen_l=(0.6, 0.15, 0.1), hand_l=(0.7, -0.1, 0.28),
            hueft_r=(-0.2, -0.05, -0.25), knie_r=(-0.45, -0.3, 0.08), knoechel_r=(-0.5, -0.73, -0.28), zeh_r=(-0.7, -0.9, 0.05),
            hueft_l=(0.2, -0.05, -0.25), knie_l=(0.47, -0.3, 0.08), knoechel_l=(0.5, -0.73, -0.28), zeh_l=(0.7, -0.9, 0.05)),
        knochen=mensch(fest={'hals': ((-0.5, 0.5), (0.25, 1), (0.42, 1.3))}),
        fuesse=('knoechel_r', 'knoechel_l', 'zeh_r', 'zeh_l'), spur=1.9, knie=2.5, dick=0.22, gebeugt=1.3,
        wesen=Zweibeiner, gang='eilen', anders=dict(weite=0.8, hub=0.1, tief=0.02), hieb=hiebe.KLAUE, hoch=175),
    'brocken': dict(
        gelenke=dict(becken=(0.07, -0.15, -0.2), huefte=(0.07, 0.02, -0.2), taille=(0.05, 0.2, -0.13), nacken=(0, 0.52, 0.1), scheitel=(0.02, 0.6, 0.48),
            schulter_r=(-0.4, 0.5, 0.1), ellbogen_r=(-0.65, 0.2), hand_r=(-0.75, -0.3),
            schulter_l=(0.42, 0.5, 0.05), ellbogen_l=(0.68, 0.2), hand_l=(0.72, -0.25),
            hueft_r=(-0.15, -0.2, -0.25), knie_r=(-0.28, -0.42, -0.24), knoechel_r=(-0.3, -0.65, -0.38), zeh_r=(-0.42, -0.77, -0.12),
            hueft_l=(0.27, -0.2, -0.2), knie_l=(0.37, -0.42, -0.14), knoechel_l=(0.4, -0.65, -0.15), zeh_l=(0.5, -0.77, 0.1)),
        knochen=mensch(fest={'hals': ((-0.12, 0.2), (0.32, 0.9), (0.33, 1))}),
        spur=1.1, dick=0.26, gebeugt=0.5, wesen=Zweibeiner, gang='stapfen', hieb=hiebe.FAUST, arme=dict(r=0.8, l=0.8), massig=1.2, hoch=180, hell=1.1),
    'salzbrecher': dict(
        gelenke=dict(becken=(0, -0.25, 0.03), huefte=(0, -0.08, 0.06), taille=(0, 0.12, 0.08), nacken=(0, 0.5, 0.12), scheitel=(-0.07, 0.5, 0.52),
            schulter_r=(-0.5, 0.4, 0.0), ellbogen_r=(-0.72, 0.02, 0.1), hand_r=(-0.8, -0.4, 0.25),
            schulter_l=(0.5, 0.4, 0.0), ellbogen_l=(0.75, 0.0, 0.1), hand_l=(0.78, -0.4, 0.25),
            hueft_r=(-0.3, -0.3, -0.08), knie_r=(-0.36, -0.55, 0.02), knoechel_r=(-0.38, -0.82, -0.12), zeh_r=(-0.45, -0.92, 0.18),
            hueft_l=(0.3, -0.3, -0.08), knie_l=(0.36, -0.55, 0.02), knoechel_l=(0.4, -0.82, -0.12), zeh_l=(0.47, -0.92, 0.18)),
        knochen=mensch(fest={'hals': ((-0.25, 0.15), (0.12, 0.8), (0.43, 1))}),
        spur=0.95, dick=0.28, wesen=Zweibeiner, gang='stapfen', hieb=hiebe.FAUST, arme=dict(r=0.8, l=0.8), massig=1.2, hoch=180, hell=1.1),
}

# Vierbeiner: vr heißt vorn rechts
VIER = beine(('vr', 'vl', 'hr', 'hl'), vorne=('vr', 'vl'))
BESTIEN['krustling'] = {**VIER, **dict(
    gelenke=dict(hinten=(0, 0.15, -0.45), vorn=(0, 0.2, 0.4), kopf=(0.05, 0.25, 0.85), schweif=(-0.1, 0.08, -0.55), schweif_e=(-0.2, -0.3, -0.92),
        vrh=(-0.27, -0.06, 0.15), vrk=(-0.48, -0.28, 0.27), vrf=(-0.52, -0.7, 0.35), vlh=(0.27, -0.06, 0.15), vlk=(0.45, -0.28, 0.27), vlf=(0.53, -0.7, 0.35),
        hrh=(-0.3, 0.02, -0.42), hrk=(-0.55, -0.21, -0.43), hrf=(-0.52, -0.7, -0.6), hlh=(0.34, 0.04, -0.42), hlk=(0.56, -0.2, -0.43), hlf=(0.56, -0.7, -0.6)),
    knochen=[('rumpf', None, 'hinten', 'vorn', dict(dick=2.5)), ('kopf', 'rumpf', 'vorn', 'kopf', dict(raum=((-0.3, 0.35), (0.05, 0.62), (0.62, 1.1)))), ('schwanz', 'rumpf', 'schweif', 'schweif_e'), *VIER['knochen']],
    wesen=Krabbler, gang='krabbeln', hebt=0.3, sprung=0.4, dick=0.26, kippt=2.2, massig=1.2, hoch=165, hell=0.8)}
BESTIEN['schlickkriecher'] = {**VIER, **dict(
    gelenke=dict(hinten=(0, 0.15, -0.4), vorn=(0, 0.18, 0.42), kopf=(-0.1, 0.2, 0.9), schweif=(0, 0.12, -0.48), schweif_e=(0, 0.08, -0.78),
        vrh=(-0.27, 0.14, 0.4), vrk=(-0.38, 0.04, 0.4), vrf=(-0.42, -0.18, 0.56), vlh=(0.18, 0.12, 0.4), vlk=(0.33, 0.0, 0.43), vlf=(0.46, -0.13, 0.58),
        hrh=(-0.28, 0.18, -0.32), hrk=(-0.46, 0.08, -0.27), hrf=(-0.62, -0.13, -0.33), hlh=(0.25, 0.2, -0.32), hlk=(0.48, 0.1, -0.27), hlf=(0.62, -0.13, -0.2)),
    knochen=[('rumpf', None, 'hinten', 'vorn', dict(dick=2.0)), ('kopf', 'rumpf', 'vorn', 'kopf', dict(raum=((-0.35, 0.12), (0.02, 0.5), (0.56, 1.1)))), ('schwanz', 'rumpf', 'schweif', 'schweif_e', dict(dick=1.6)), *VIER['knochen']],
    farbe=[(((-1, 1), (-1, 1), (-1, 0.5)), (0.1, 0.088, 0.068))],
    wesen=Krabbler, gang='krabbeln', hebt=0.25, sprung=0.35, dick=0.2, kippt=2.6, hoehe=1.15, hoch=140, anders=dict(weite=0.55), hell=1.2)}
# Die Lache fließt am Boden mit und kippt im Sturz nicht mit um, die Ketten hängen an den Händen
BESTIEN['mutter-lauge'] = dict(
    gelenke=dict(becken=(0, -0.12, 0.38), huefte=(0, 0.02, 0.38), taille=(0, 0.2, 0.38), nacken=(0, 0.5, 0.33), scheitel=(0, 0.8, 0.36),
        schulter_r=(-0.24, 0.4, 0.3), ellbogen_r=(-0.38, 0.12, 0.3), hand_r=(-0.5, -0.12, 0.33), kette_r=(-0.5, -0.7, 0.2),
        schulter_l=(0.24, 0.4, 0.3), ellbogen_l=(0.38, 0.12, 0.3), hand_l=(0.5, -0.12, 0.33), kette_l=(0.49, -0.7, 0.2),
        hueft_r=(-0.13, -0.1, 0.38), knie_r=(-0.24, -0.46, 0.4), knoechel_r=(-0.3, -0.78, 0.33), zeh_r=(-0.33, -0.86, 0.52),
        hueft_l=(0.13, -0.1, 0.38), knie_l=(0.24, -0.46, 0.4), knoechel_l=(0.3, -0.78, 0.33), zeh_l=(0.33, -0.86, 0.52), lache_a=(0, -0.9, -0.3), lache_b=(0, -0.9, 0.6)),
    knochen=mensch([('waffe_r', 'unterarm_r', 'hand_r', 'kette_r', dict(dick=0.15, raum=((-0.6, -0.45), (-0.72, -0.33), (0.1, 0.24)))),
                    ('waffe_l', 'unterarm_l', 'hand_l', 'kette_l', dict(dick=0.15, raum=((0.44, 0.6), (-0.72, -0.33), (0.1, 0.24)))),
                    ('lache', None, 'lache_a', 'lache_b', dict(raum=(ALLES, (-1, -0.845), ALLES)))]),
    robe=0.7, spur=1, wesen=Laugenherrin, gang='stapfen', anders=dict(weite=0.36, hub=0.015, wiegen=0.02, kipp=0.03), hieb=hiebe.FAUST, arme=dict(r=0.6, l=0.6),
    hoch=260, zahl=dict(steht=2, geht=8, schlag=8, zuckt=1, faellt=5), hell=0.85)
