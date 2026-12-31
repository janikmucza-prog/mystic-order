# Rendert die Modelle aus werkzeuge/modelle/ mit Blender in den Winkel des Spiels.
# Aufruf im Projektordner: python3 werkzeuge/rendere.py [name ...]   (braucht das Paket bpy, dazu Pillow und numpy)
# Objekte landen in bilder/objekte/, Wesen in entwuerfe/figuren/malerei/ (danach werkzeuge/figuren/). Die Maße kommen in die masse.json daneben.
import json
import os
import sys

sys.path.insert(0, 'werkzeuge')
from modelle import buehne  # noqa: E402
from modelle.verzeichnis import OBJEKTE, WESEN  # noqa: E402



def merke(datei, name, werte):
    alle = json.load(open(datei)) if os.path.exists(datei) else {}
    alle[name] = werte
    with open(datei, 'w') as f:
        f.write('{\n' + ',\n'.join(f'  "{k}": {json.dumps(alle[k])}' for k in sorted(alle)) + '\n}\n')
    print(name, flush=True)


def rendere_wesen(name, baue, weite, mitte):
    masse, koerper = {'blick': -1}, None
    for ansicht, drehung in (('vorn', 20), ('hinten', 250), ('schlag', 20)):
        buehne.leere()
        baue(ansicht == 'schlag')
        m = buehne.rendere(f'entwuerfe/figuren/malerei/{name}-{ansicht}.webp', weite, mitte, drehe=drehung)
        koerper = koerper or m['hoehe']
        # In Körperhöhen: Breite, Höhe, Fußmitte, Anteil unter dem Standpunkt
        q = m['hoehe'] / koerper
        masse[ansicht] = [round(m['breite'] * q, 3), round(q, 3), round(m['fuss'] * q, 3), round(m['unten'] * q, 3)]
    return masse


if __name__ == '__main__':
    nur = sys.argv[1:]
    for name, (baue, weite, mitte) in OBJEKTE.items():
        if not nur or name in nur:
            buehne.leere()
            baue()
            merke('bilder/objekte/masse.json', name, buehne.rendere(f'bilder/objekte/{name}.webp', weite, mitte))
    for name, werte in WESEN.items():
        if not nur or name in nur:
            merke('entwuerfe/figuren/malerei/masse.json', name, rendere_wesen(name, *werte))
