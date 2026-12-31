# Felder einer Figur und die Knochen, die alle Menschen teilen.
#
# gelenke  Name -> (x, y) oder (x, y, z) im geformten Körper, abgelesen mit schau.py raster. x: rechts im Bild von vorn,
#          y: oben, z: nach vorn. Ohne z gilt die Mitte des Körpers an dieser Stelle. Die rechte Hand liegt bei x < 0
# knochen  (Name, Elternknochen, von, bis, {dick, starr, raum}). raum: Kästen ((x von, bis), (y von, bis), (z von, bis))
#          oder Linien (Anfang, Ende, Abstand), deren Haut fest zum Knochen gehört, etwa Klinge und Schild
# wesen    Klasse mit den Bewegungen: Zweibeiner, Krabbler, Qualle, Geist. fest=True: dreht sich nie, siehe fest.py
# gang     Laufart aus gang.py, anders: abweichende Werte daraus. arme: Anteil des Armschwungs je Seite
# hieb     Schlüsselstellen des Schlags aus hiebe.py. griff: Stelle am Stiel, die die linke Hand hält
# gebeugt  so weit geht die Figur nach vorn gebückt (Bogenmaß): Im Sturz streckt sie sich
# robe     0 bis 1: unter langem Stoff bleiben die Knie gestreckt
# farbe    [(Kasten, Farbe)] für Stellen, die keine Malerei zeigt. hell: Helligkeit im Bogen
# massig   über 1: Koloss, der im Spiel kleiner gezeigt wird, damit er den Helden nicht verdeckt
# hoch     Körperhöhe im Bogen in Bildpunkten. zahl: Bilder je Ablauf. richtungen: weniger als acht
ALLES = (-9, 9)  # ganze Ausdehnung


def mensch(waffen=(), fest=None):
    """waffen: weitere Knochen, fest: Knochen -> raum"""
    fest = fest or {}
    k = [
        ('becken', None, 'becken', 'huefte'),
        ('bauch', 'becken', 'huefte', 'taille'),
        ('brust', 'bauch', 'taille', 'nacken'),
        ('hals', 'brust', 'nacken', 'scheitel'),
    ]
    for s in 'rl':
        k += [
            (f'oberarm_{s}', 'brust', f'schulter_{s}', f'ellbogen_{s}'),
            (f'unterarm_{s}', f'oberarm_{s}', f'ellbogen_{s}', f'hand_{s}'),
        ]
        k += [
            (f'schenkel_{s}', 'becken', f'hueft_{s}', f'knie_{s}'),
            (f'wade_{s}', f'schenkel_{s}', f'knie_{s}', f'knoechel_{s}'),
            (f'fuss_{s}', f'wade_{s}', f'knoechel_{s}', f'zeh_{s}'),
        ]
    return [(*q[:4], dict(raum=fest[q[0]])) if q[0] in fest else q for q in k] + list(waffen)


def beine(namen, vorne):
    """Bein o (Hüfte bis Knie) und Bein u (Knie bis Fuß) je Name, im Kreuzgang. Gelenke: <name>h, <name>k, <name>f"""
    k = [q for n in namen for q in ((n + '_o', 'rumpf', n + 'h', n + 'k'), (n + '_u', n + '_o', n + 'k', n + 'f'))]
    takt = {n: dict(phase=0.5 * ((n[0] == 'v') == (n[1] == 'r'))) for n in namen}
    return dict(knochen=k, beine=takt, fuesse=tuple(n + 'f' for n in namen), vorne=vorne)
