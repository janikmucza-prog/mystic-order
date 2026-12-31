# Bühne für vorgerenderte Bilder: Kamera im Winkel des Spiels, Licht wie auf den gemalten Figuren, freigestelltes Bild.
# Ein Feld im Spiel ist 1 Einheit. x zeigt im Bild nach rechts unten, -y nach links unten, z nach oben.
import math
import os

import bpy
import numpy as np
from PIL import Image

FELD = 62.225  # Bildpunkte der Spielwelt je Einheit auf dem Schirm (88 / Wurzel 2)
SCHARF = 2.1  # Bildpunkte im gespeicherten Bild je Bildpunkt der Spielwelt


def leere():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def _licht(ort, staerke, farbe, groesse):
    d = bpy.data.lights.new('licht', 'AREA')
    d.energy, d.color, d.size = staerke, farbe, groesse
    o = bpy.data.objects.new('licht', d)
    bpy.context.collection.objects.link(o)
    o.location = ort
    o.rotation_euler = (-o.location).to_track_quat('-Z', 'Y').to_euler()


def _richte_ein(weite, mitte, proben):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = proben
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 5
    s.render.film_transparent = True
    s.view_settings.view_transform = 'Standard'
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    k = bpy.data.objects.new('kamera', bpy.data.cameras.new('kamera'))
    bpy.context.collection.objects.link(k)
    k.data.type = 'ORTHO'
    k.data.ortho_scale = weite
    a = math.radians(30)
    k.location = (20 * math.cos(a) * math.sqrt(0.5), -20 * math.cos(a) * math.sqrt(0.5), 20 * math.sin(a) + mitte)
    k.rotation_euler = (math.radians(60), 0, math.radians(45))
    s.camera = k
    s.render.resolution_x = s.render.resolution_y = round(weite * FELD * SCHARF)
    w = bpy.data.worlds.new('welt')
    s.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (0.1, 0.13, 0.19, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = 0.55
    _licht((-3, -7, 8), 1150, (1, 0.84, 0.64), 2.5)
    _licht((5, 6, 5), 620, (0.45, 0.68, 1), 2)


def rendere(ziel, weite, mitte=1.0, proben=40, drehe=0, objekt=None):
    """Rendert die Szene und gibt (Höhe in der Spielwelt, Anteil unter dem Standpunkt, Breite, Fußmitte) zurück."""
    if drehe:
        wurzel = bpy.data.objects.new('wurzel', None)
        bpy.context.collection.objects.link(wurzel)
        for o in list(bpy.context.collection.objects):
            if o.parent is None and o is not wurzel:
                o.parent = wurzel
        wurzel.rotation_euler[2] = math.radians(drehe)
    _richte_ein(weite, mitte, proben)
    roh = ziel + '.png'
    bpy.context.scene.render.filepath = os.path.abspath(roh)
    bpy.ops.render.render(write_still=True)
    im = Image.open(roh).convert('RGBA')
    kasten = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    k = FELD * SCHARF
    boden_y = im.height / 2 + mitte * math.cos(math.radians(30)) * k  # Standpunkt im Bild
    aus = im.crop(kasten)
    aus.save(ziel, quality=88)
    os.remove(roh)
    hoehe = aus.height / SCHARF
    return {
        'hoehe': round(hoehe),
        'unten': round((kasten[3] - boden_y) / aus.height, 3),
        'breite': round(aus.width / aus.height, 3),
        'fuss': round((im.width / 2 - kasten[0]) / aus.height, 3),
    }
