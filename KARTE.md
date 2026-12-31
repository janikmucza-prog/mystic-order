# Karte: was wo liegt

```
index.html           nur Aufbau der Seite
klassenwahl.html     Entwurf der Klassenwahl, eigene Seite; öffnet index.html, die Klasse wirkt dort noch nicht
bilder/              gemalte Halle, Klassenfiguren und Texturen
app.webmanifest      Name und Symbol für den Home-Bildschirm
entwuerfe/           Konzept und Bildaufträge
css/                 Aussehen (basis: Spielbild und Leiste, menue: Charakter und Beutel)
src/main.js          verdrahtet alles und hält die Spielschleife
src/kern/            Werkzeuge ohne Spielwissen: Rechnen, Ereignisse, Zeichenhilfen
src/daten/           reine Werte: Karte, Gegner, Gegenstände, Fähigkeiten
src/spiel/           Regeln und Spielstand, ohne Bildschirm
src/grafik/          zeichnet den Stand, rechnet nichts am Spiel
src/grafik/figuren/  Baupläne der 3D Figuren und ihre Bildspeicher
src/grafik/figuren/klassen/  3D Baupläne der sechs Klassen fürs laufende Spiel, noch nicht eingebunden
src/ui/              Leiste, Menü, Eingabe, Symbole
tests/               Tests der Spielregeln
werkzeuge/           Prüfung des Aufbaus, Bilderzeugung
```

## Wer darf wen kennen

| Schicht | darf importieren aus          |
| ------- | ----------------------------- |
| kern    | kern                          |
| daten   | daten, kern                   |
| spiel   | spiel, daten, kern            |
| grafik  | grafik, spiel, daten, kern    |
| ui      | ui, grafik, spiel, daten, kern |

Meldet die Spiellogik etwas nach außen, dann über `src/kern/ereignisse.js`
(`melde` und `bei`). Sie ruft die Oberfläche nie direkt auf.

## Anknüpfungen zum Erweitern

| Neu            | Eintragen in                                                                 |
| -------------- | ---------------------------------------------------------------------------- |
| Gegenstand     | `daten/gegenstaende.js` (`GRUND`), bei neuem Bild auch `ui/symbole.js`       |
| Gegnerart      | `daten/gegner.js`, Figur in `grafik/figuren/`, Anmeldung in `verzeichnis.js` |
| Figur          | Bauplan wie `held.js`, gebaut von `geruest.js`                               |
| Klasse         | `daten/klassen.js`, Bauplan in `grafik/figuren/klassen/`, dort in `verzeichnis.js` |
| Fähigkeit      | `daten/faehigkeiten.js`, Knopf in `index.html`, Symbol in `ui/symbole.js`    |
| Aufstellung    | `daten/karte.js` (Wände, Fackeln, Gegner, Beute)                             |

## Wo eine Rechnung liegt

| Frage                            | Datei                |
| -------------------------------- | -------------------- |
| Schaden, Verteidigung, Höchstwerte | `spiel/werte.js`     |
| Zufallsgegenstände               | `spiel/gegenstand.js` |
| Anlegen, Ablegen, Benutzen       | `spiel/inventar.js`  |
| Namen und Figurenplätze          | `spiel/klassenwahl.js` |
| Treffer und Fähigkeiten          | `spiel/kampf.js`     |
| Fallenlassen und Aufheben        | `spiel/beute.js`     |
| Wegsuche und Bewegung            | `spiel/bewegung.js`  |
| Welt zu Bildschirm               | `grafik/sicht.js`    |
