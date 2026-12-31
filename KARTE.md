# Karte: was wo liegt

```
index.html           Aufbau der Seite
data/                alle Spielwerte als JSON
src/main.ts          verdrahtet alles und hält die Spielschleife (25 Takte je Sekunde)
src/core/            Werkzeuge ohne Spielwissen: Zufall mit Startwert, Rechnen, Schrägansicht
src/mapgen/          Karte erzeugen, Wege suchen
src/entities/        Formen von Held, Monster, Spielstand
src/items/           Gegenstände, Anlegen, Trinken
src/loot/            Beute würfeln, fallen lassen, aufheben
src/combat/          Formeln und Treffer
src/skills/          Fertigkeiten
src/ai/              Verhalten der Gegner
src/spiel/           neues Spiel, Befehle des Spielers, ein Takt
src/grafik/          zeichnet den Stand, rechnet nichts am Spiel
src/grafik/figuren/  Baupläne der 3D Figuren und ihr Bildspeicher
src/ui/              Kugeln, Knöpfe, Fingereingabe, Tasche, Übersichtskarte
tests/               Tests der Regeln
werkzeuge/           Prüfung des Aufbaus
docs/KONZEPT.md      das Konzept, nach dem gebaut wird
```

## Wer darf wen kennen

Jede Schicht darf sich selbst und das Folgende importieren. Werte aus `data/` sind überall erlaubt.

| Schicht  | darf importieren aus                |
| -------- | ----------------------------------- |
| core     | nichts                              |
| mapgen   | core                                |
| entities | core, mapgen, nur `combat/formeln`  |
| items    | core, entities                      |
| loot     | core, entities, items               |
| combat   | core, entities, loot                |
| skills   | core, entities, combat              |
| ai       | core, entities, combat, mapgen      |
| spiel    | alle Regelschichten                 |
| grafik   | core, mapgen, entities              |
| ui       | alle Regelschichten, grafik         |

Die Regeln melden nach außen nur über `spielstand.meldungen`. Sie rufen die Oberfläche nie auf.
`node werkzeuge/pruefe-aufbau.js` prüft das.

## Anknüpfungen zum Erweitern

| Neu            | Eintragen in                                                                               |
| -------------- | ------------------------------------------------------------------------------------------ |
| Gegenstand     | `data/gegenstaende.json`, bei neuem Bild auch `ui/symbole.ts`                               |
| Gegnerart      | `data/monster.json`, Bauplan in `grafik/figuren/`, Eintrag in `figuren/sprites.ts`          |
| Fertigkeit     | `data/fertigkeiten.json`, Wirkung in `skills/`, Knopf in `index.html`, Symbol              |
| Klasse         | `data/klassen.json`, Bauplan in `grafik/figuren/`                                           |
| Gebiet         | `data/karten.json`, bei neuem Gelände `mapgen/` und `grafik/texturen.ts`                    |

## Wo eine Rechnung liegt

| Frage                              | Datei                    |
| ---------------------------------- | ------------------------ |
| Kampfformeln aus dem Konzept       | `combat/formeln.ts`      |
| Trefferablauf, Tod, Erfahrung      | `combat/treffer.ts`      |
| Werte des Helden                   | `entities/held.ts`       |
| Anlegen, Ablegen, Trinken          | `items/inventar.ts`      |
| Beute                              | `loot/`                  |
| Was ein Antippen auslöst           | `spiel/befehle.ts`       |
| Welt zu Bildschirm                 | `grafik/sicht.ts`        |
