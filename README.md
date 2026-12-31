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
- Vier Level mit Übergängen: Brackwiesen, Salzstollen, Kammer der Lauge, Aschegruft
- Neun Gegner mit fünf Verhaltensweisen, darunter die Endgegnerin Mutter Lauge
- Gegner lassen Gold und Gegenstände fallen
- Menü für Charakter und Beutel: anlegen, ablegen, vergleichen
- Erfahrung, Stufen, Attributpunkte

## Offen

- Speichern (beim Neuladen ist alles weg)
- Sterben: der Held behält immer mindestens 10 % Leben
- Weitere Gebiete von Akt 1 und die Siedlung Pfahlheim
- Angelegte Ausrüstung am Helden sichtbar machen
