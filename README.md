# mystic-order

Action-Rollenspiel im Browser mit schräger Draufsicht, gedacht fürs iPad.
Spieltitel: **Mystic Order** (aktueller Stand: Entwurf).

## Starten

```
npm start
```

Dann `http://localhost:8000` öffnen. Ein Doppelklick auf `index.html` reicht
nicht, weil das Spiel aus Modulen besteht.

Der Entwurf der Klassenwahl liegt daneben: `http://localhost:8000/klassenwahl.html`.

## Entwickeln

`npm test` prüft die Spielregeln und den Aufbau (Schichten, Dateilänge).
Was wo liegt, steht in [KARTE.md](KARTE.md), die Regeln in [CLAUDE.md](CLAUDE.md).

## Stand

- Sechs Klassen (und der Ritter) mit je drei Fähigkeiten, dazu Tränke; Laufen und Angreifen per Antippen
- Zehn Orte mit Übergängen, jeder mit eigenem Gelände, Licht und meist einer eigenen Gefahr:
  Brackwiesen, Aschegruft, Krustenpfad (brechende Stege), Ertrunkener Hof (Flut), Salzstollen, Reusenwald (Fallen),
  Wrackfeld (Gewitter), Leuchtturmkeller (kreisender Strahl), Kammer der Lauge, Im Leib der Lauge (Dorne im Herztakt)
- Sechzehn Gegner mit neun Verhaltensweisen, darunter die Endgegner Mutter Lauge und das Herz der Lauge
- Reiseliste im Menü, um im Entwurf jeden Ort direkt anzusehen
- Gegner lassen Gold und Gegenstände fallen
- Menü für Charakter und Beutel: anlegen, ablegen, vergleichen
- Erfahrung, Stufen, Attributpunkte

## Offen

- Speichern (beim Neuladen ist alles weg)
- Sterben: der Held behält immer mindestens 10 % Leben
- Siedlung Pfahlheim
- Angelegte Ausrüstung am Helden sichtbar machen
