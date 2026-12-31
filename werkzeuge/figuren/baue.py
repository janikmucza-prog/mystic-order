# Baut Bilderbögen und trägt ihre Maße ein: python werkzeuge/figuren/baue.py name ...   Ohne Namen: alle.
import fcntl
import json
import os
import sys

from bogen import packe
from gestalten.verzeichnis import FIGUREN
from ordner import BILDER, MALEREI


def merke(name, angaben):
    """Mehrere Bauten dürfen gleichzeitig laufen, eintragen darf immer nur einer"""
    datei = f'{BILDER}masse.json'
    schloss = open(f'{MALEREI}masse.json')
    fcntl.flock(schloss, fcntl.LOCK_EX)
    alle = json.load(open(datei)) if os.path.exists(datei) else {}
    alle[name] = angaben
    zeilen = (f'  "{k}": {json.dumps(alle[k], separators=(",", ":"))}' for k in sorted(alle))
    with open(datei, 'w') as f:
        f.write('{\n' + ',\n'.join(zeilen) + '\n}\n')
    schloss.close()


if __name__ == '__main__':
    for name in sys.argv[1:] or FIGUREN:
        blatt, angaben = packe(name)
        blatt.save(f'{BILDER}{name}.webp', quality=82, method=5)
        merke(name, angaben)
        print(name, blatt.size, os.path.getsize(f'{BILDER}{name}.webp') // 1024, 'KB', flush=True)
