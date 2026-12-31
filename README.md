# mystic-order

Action-Rollenspiel im Browser mit schräger Draufsicht, gedacht fürs iPad.
Arbeitstitel im Spiel: **Aschegruft** (aktueller Stand: Entwurf).

## Starten

```
npm start
```

Dann `http://localhost:8000` öffnen. Ein Doppelklick auf `index.html` reicht
nicht, weil das Spiel aus Modulen besteht. Es braucht eine Internetverbindung,
weil three.js (r128) von cdnjs geladen wird.

Der Entwurf der Klassenwahl liegt daneben: `http://localhost:8000/klassenwahl.html`.

## Entwickeln

`npm test` prüft die Spielregeln und den Aufbau (Schichten, Dateilänge).
Was wo liegt, steht in [KARTE.md](KARTE.md), die Regeln in [CLAUDE.md](CLAUDE.md).

## Stand

- Laufen per Antippen, Hieb, Feuerring, Frostnova, Tränke
- Gegner lassen Gold und Gegenstände fallen
- Menü für Charakter und Beutel: anlegen, ablegen, vergleichen
- Erfahrung, Stufen, Attributpunkte

## Offen

- Speichern (beim Neuladen ist alles weg)
- Angelegte Ausrüstung am Helden sichtbar machen
