# Holt die Wesen aus werkzeuge/modelle/ als Körper mit eingebrannten Farben: hole_wesen.py name ...   Braucht das Paket bpy.
import sys

import bpy  # muss vor bmesh stehen
import bmesh  # noqa: I001
import numpy as np

sys.path.insert(0, 'werkzeuge')
from modelle import buehne  # noqa: E402
from modelle.verzeichnis import WESEN  # noqa: E402

from ordner import speichere_koerper  # noqa: E402

KANTE = 0.07  # längere Kanten werden geteilt, die Farbe sitzt auf den Punkten


def richte_ein():
    s = bpy.context.scene
    s.render.engine, s.cycles.samples = 'CYCLES', 4
    s.world = bpy.data.worlds.new('w')
    s.world.light_settings.distance = 0.35
    s.render.bake.target = 'VERTEX_COLORS'
    return s


def nur_netze(s):
    """Alles wird zu Netzen. Die Stoffe lesen Objektkoordinaten, deshalb bleiben die Teile getrennt"""
    teile = [o for o in s.objects if o.type in ('MESH', 'CURVE', 'META')]
    bpy.ops.object.select_all(action='DESELECT')
    for o in teile:
        o.select_set(True)
    bpy.context.view_layer.objects.active = teile[0]
    bpy.ops.object.convert(target='MESH')
    return [o for o in s.objects if o.type == 'MESH']


def verfeinere(netz):
    for _ in range(5):
        b = bmesh.new()
        b.from_mesh(netz)
        bmesh.ops.triangulate(b, faces=b.faces)
        lang = [e for e in b.edges if e.calc_length() > KANTE]
        if lang:
            bmesh.ops.subdivide_edges(b, edges=lang, cuts=1, use_grid_fill=True)
            bmesh.ops.triangulate(b, faces=b.faces)
        b.to_mesh(netz)
        b.free()
        if not lang:
            return


def brenne(s, teile, art, **wie):
    for o in teile:
        o.select_set(True)
    for k, wert in wie.items():
        setattr(s.render.bake, k, wert)
    bpy.ops.object.bake(type=art)
    aus = []
    for o in teile:
        c = np.empty(len(o.data.vertices) * 4, 'f4')
        o.data.color_attributes['farbe'].data.foreach_get('color', c)
        aus.append(c.reshape(-1, 4)[:, :3].copy())
    return np.concatenate(aus)


def sammle(teile):
    orte, flaechen, ab = [], [], 0
    for o in teile:
        m = o.data
        m.calc_loop_triangles()
        v, f = np.empty(len(m.vertices) * 3), np.empty(len(m.loop_triangles) * 3, 'i4')
        m.vertices.foreach_get('co', v)
        m.loop_triangles.foreach_get('vertices', f)
        lage = np.array(o.matrix_world)
        orte.append(v.reshape(-1, 3) @ lage[:3, :3].T + lage[:3, 3])
        flaechen.append(f.reshape(-1, 3) + ab)
        ab += len(m.vertices)
    x, y, z = np.concatenate(orte).T
    return np.stack([x, z, -y], 1), np.concatenate(flaechen)


def hole(name):
    buehne.leere()
    WESEN[name][0](False)
    s = richte_ein()
    teile = nur_netze(s)
    for o in teile:
        verfeinere(o.data)
        o.data.color_attributes.new('farbe', 'FLOAT_COLOR', 'POINT')
        o.data.color_attributes.active_color_index = 0
    farbe = brenne(s, teile, 'DIFFUSE', use_pass_direct=False, use_pass_indirect=False, use_pass_color=True)
    glut = brenne(s, teile, 'EMIT')
    ecken = brenne(s, teile, 'AO')
    hell = farbe * (0.3 + 0.7 * ecken) * 0.95 + glut / np.maximum(1, glut.max(1, keepdims=True))
    speichere_koerper(name, *sammle(teile), np.clip(hell, 0, 1) ** (1 / 2.2))


if __name__ == '__main__':
    for name in sys.argv[1:]:
        hole(name)
        print(name, flush=True)
