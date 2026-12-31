# mystic-order

Action-Rollenspiel im Browser mit schräger Draufsicht, gedacht fürs iPad.
Spieltitel: **Mystic Order**.

## Starten

```
npm start
```

Dann `http://localhost:8000/klassenwahl.html` öffnen: Dort wählst du eine Figur und startest das Spiel. Ein Doppelklick auf `index.html` reicht
nicht, weil das Spiel aus Modulen besteht.

`http://localhost:8000` startet direkt ins Spiel, ohne Figur und ohne Speichern.

## Entwickeln

`npm test` prüft die Spielregeln und den Aufbau (Schichten, Dateilänge).
Was wo liegt, steht in [KARTE.md](KARTE.md), die Regeln in [CLAUDE.md](CLAUDE.md).

## Stand

- Sechs Klassen (und der Ritter) mit je drei Fähigkeiten, dazu Tränke, die Leben und Mana über vier Sekunden auffüllen
- Antippen zum Laufen und Angreifen, Finger liegen lassen und ziehen zum Lenken
- Siedlung Pfahlheim: Heilerin, Schmied, Truhe und Fährmann, dazu Rückkehrportale
- Sterben: Ausrüstung bleibt beim Leichnam, 10 % Gold gehen verloren; in Hardcore endgültig.
  Wer vor dem Bergen noch einmal fällt, findet den alten Leichnam in Pfahlheim
- Speichern von selbst, je Figur und nur im jeweiligen Browser
- Kampf mit Ausholen, Treffer in der Mitte des Schlags, Zucken, Taumeln, Blut und liegenden Gefallenen
- Erzeugte Geräusche für Kampf, Gegner, Schritte, Zauber und Beute, abschaltbar im Menü
- Zehn Kampforte mit Übergängen, jeder mit eigenem Gelände, Licht und meist einer eigenen Gefahr:
  Brackwiesen, Aschegruft, Krustenpfad (brechende Stege), Ertrunkener Hof (Flut), Salzstollen, Reusenwald (Fallen),
  Wrackfeld (Gewitter), Leuchtturmkeller (kreisender Strahl), Kammer der Lauge, Im Leib der Lauge (Dorne im Herztakt)
- Sechzehn Gegner mit neun Verhaltensweisen, darunter die Endgegner Mutter Lauge und das Herz der Lauge
- Kleine Gegner kommen in Rudeln von 5 bis 8 und umringen den Helden; je Kampfort ein Elite-Gegner mit Namen,
  besonderer Eigenschaft und guter Beute
- Übersichtskarte über dem Spielbild, die sich beim Laufen aufdeckt und je Ort gemerkt wird
- Beute am Boden mit Namen auf Knopfdruck
- Reiseliste im Menü, um jeden Ort direkt anzusehen
- Gegner lassen Gold und Gegenstände fallen
- Menü für Charakter und Beutel: anlegen, ablegen, vergleichen
- Erfahrung, Stufen, Attributpunkte

## Offen

Als Nächstes, in dieser Reihenfolge:

1. Fähigkeitenbäume für alle sechs Klassen
2. Beute und Beutel ausbauen, Gürtel für Tränke
3. Große offene Marsch mit Wegsteinen

Außerdem:

- Lauftempo am iPad beurteilen (jetzt 3,4 Felder je Sekunde, zur Wahl stehen 4 bis 4,5)
- Klang und Lautstärke der Geräusche am iPad beurteilen
- Angelegte Ausrüstung am Helden sichtbar machen
