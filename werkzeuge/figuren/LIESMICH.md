# Figuren in acht Richtungen

Aus zwei gemalten Bildern (von vorn und von hinten) entsteht ein Körper mit Gelenken. Der wird bewegt und aus acht
Richtungen abgemalt. Das Spiel zeigt nur noch fertige Einzelbilder, es spiegelt und verbiegt nichts.

## Der Weg einer Figur

Alles im Projektordner starten.

| Schritt | Befehl | Ergebnis |
| ------- | ------ | -------- |
| 1. Malerei | `<name>-vorn.webp` und `<name>-hinten.webp`, freigestellt | `entwuerfe/figuren/malerei/` |
| 2. Formen | `python werkzeuge/figuren/forme.py <name>` | `entwuerfe/figuren/form/` |
| 3. Netz lesen | `python werkzeuge/figuren/netze.py <name>` | `entwuerfe/figuren/netz/` (nicht im Git) |
| 4. Bemalen | `python werkzeuge/figuren/bemale.py <name>` | `entwuerfe/figuren/koerper/` |
| 5. Gelenke ablesen | `python werkzeuge/figuren/schau.py raster <name>` | Eintrag in `gestalten/` |
| 6. Prüfen | `schau.py haut`, `rund`, `bewegt` | `entwuerfe/figuren/probe/` (nicht im Git) |
| 7. Bauen | `python werkzeuge/figuren/baue.py <name>` | `bilder/figuren/<name>.webp` und `masse.json` |

Wer nur eine Bewegung ändert, braucht nur Schritt 6 und 7. Schritt 2 und 3 brauchen TripoSG samt Gewichten (etwa 8 GB),
der Ordner steht in der Umgebungsvariable `TRIPOSG`. Der Rest braucht `numpy`, `scipy`, `scikit-image`, `numba`, `Pillow`.

Die eigenen 3D-Wesen aus `werkzeuge/modelle/` (Spinne, Qualle, Laternengeist) holt `hole_wesen.py` statt der Schritte 1 bis 4.
Kokon und Herz drehen sich nie und behalten ihre gerenderten Bilder (`fest.py`).

## Wer was macht

| Datei | Aufgabe |
| ----- | ------- |
| `gestalten/` | je Figur Gelenke, Knochen, Laufart, Schlag; alle Felder erklärt `gestalten/bausteine.py` |
| `hiebe.py` | Schläge als Schlüsselhaltungen: Schwert, Hammer, zwei Klingen, Klauen, Fäuste, Zauber, Schuss |
| `gang.py` | Laufarten |
| `zweibeiner.py`, `krabbler.py`, `schwebe.py`, `lauge.py` | Stand, Schritt, Schlag, Zucken und Sturz je Körperbau; Mutter Lauge zerfließt statt zu stürzen |
| `skelett.py`, `pose.py` | wie Knochen die Haut mitnehmen |
| `randlicht.py` | nimmt das gemalte Seitenlicht heraus |
| `raster.py`, `malen.py` | zeichnen den Körper |
| `bogen.py` | alle Bilder einer Figur, eng gepackt |

## Der Bogen

Richtung 0 schaut zum Betrachter, dann geht es gegen den Uhrzeigersinn weiter: 2 nach rechts, 4 weg, 6 nach links.
Je Ablauf stehen in `masse.json` die Felder nach Richtung und darin nach Nummer: x, y, Breite, Höhe und der Standpunkt.
Gestürzte gibt es nur in den vier schrägen Richtungen. Gelesen wird das in `src/grafik/figuren/bogen.js`.

## Helden mit Ausrüstung

Den Bogen einer Klasse malt das Spiel selbst (`src/grafik/helden/`), denn er hängt davon ab, was der Held trägt. Dafür
bekommt es den Körper ohne seine gemalte Waffe und die Lage aller Knochen in jedem Bild.

| Befehl | Ergebnis |
| ------ | -------- |
| `packe_helden.py <klasse>` | `bilder/helden/<klasse>.json`: Haut, Knochen, je Haltung alle Bilder |
| `male_helme.py`, dann `forme.py`, `netze.py`, `bemale.py`, `packe_helme.py <name>` | `bilder/helden/helme/<name>.json` |

Die Haltungen (eine Hand, beide Hände, zwei Klingen, Schuss, Stab, jeweils auch mit Schild) stehen in `haltungen.py`, Kopfmaß
und Gepäck je Klasse in `packe_helden.py`. Nach einer Änderung an Gelenken, Gang oder Schlägen also auch `packe_helden.py`
laufen lassen. Die fertigen Bögen aus `baue.py` bleiben als Ersatz für Geräte ohne WebGL 2. Beides braucht `fast_simplification`.
