# Karte: was wo liegt

```
index.html           nur Aufbau der Seite
klassenwahl.html     Entwurf der Klassenwahl, eigene Seite; öffnet index.html und übergibt die Figur im Adressanhang
bilder/              gemalte Halle, Texturen, Objekte und Figuren (je Figur vorn, hinten, schlag)
app.webmanifest      Name und Symbol für den Home-Bildschirm
entwuerfe/           Konzept und Bildaufträge
css/                 Aussehen (basis: Spielbild und Leiste, menue: Charakter und Beutel)
src/laden.js         lädt zuerst Bilder und Maße, dann main.js
src/main.js          verdrahtet alles und hält die Spielschleife
src/kern/            Werkzeuge ohne Spielwissen: Rechnen, Ereignisse, Zeichenhilfen
src/daten/           reine Werte: Gegenstände, Fähigkeiten
src/daten/klassen/   je Klasse eine Datei: Werte, Fertigkeitsbäume, Startfähigkeiten, Größe und Gang
src/daten/gegner/    je Gegner eine Datei
src/daten/level/     je Level eine Datei: Räume, Objekte, Gegner, Beute, Ausgänge
src/spiel/           Regeln und Spielstand, ohne Bildschirm
src/spiel/verhalten/ je Verhaltensweise der Gegner eine Datei
src/grafik/          zeichnet den Stand, rechnet nichts am Spiel
src/grafik/themen/   je Levelthema eine Datei: Texturen, Licht, Nebel, Spuren am Boden
src/grafik/figuren/  gemalte Figuren: Ansicht, Haltung, Gang
src/ui/              Leiste, Menü, Eingabe, Symbole
tests/               Tests der Spielregeln
werkzeuge/           Prüfung des Aufbaus, Bilder erzeugen, freistellen und kacheln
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
| Gegner         | eigene Datei in `daten/gegner/`, dort in `verzeichnis.js`; Bilder in `bilder/figuren/`, Maße in `masse.json` |
| Verhalten      | eigene Datei in `spiel/verhalten/`, dort in `verzeichnis.js`; Anschluss `k` in `spiel/gegner.js` |
| Level          | eigene Datei in `daten/level/`, dort in `verzeichnis.js`; Ausgang in einem anderen Level |
| Levelthema     | eigene Datei in `grafik/themen/`, dort in `verzeichnis.js`; Bodenspuren in `grafik/flecken.js` |
| Objekt         | Bild in `bilder/objekte/`, Größe in `grafik/objekte.js` |
| Gangart        | `grafik/figuren/gang.js` |
| Klasse         | eigene Datei in `daten/klassen/`, dort in `verzeichnis.js`; Bilder wie beim Gegner |
| Fähigkeit      | `leiste` der Klasse in `daten/klassen/`, Zeichen in `ui/klassensymbole.js`; neue Wirkung im Anschluss in `spiel/kampf.js` |

## Wo eine Rechnung liegt

| Frage                            | Datei                |
| -------------------------------- | -------------------- |
| Schaden, Verteidigung, Höchstwerte | `spiel/werte.js`     |
| Zufallsgegenstände               | `spiel/gegenstand.js` |
| Anlegen, Ablegen, Benutzen       | `spiel/inventar.js`  |
| Namen und Figurenplätze          | `spiel/klassenwahl.js` |
| Treffer und Fähigkeiten          | `spiel/kampf.js`     |
| Gift, Fluch, Stärkung über Zeit  | `spiel/wirkung.js`   |
| Flug und Treffer von Geschossen  | `spiel/geschosse.js` |
| Wer gespielt wird, Startwerte    | `spiel/held.js`      |
| Fallenlassen und Aufheben        | `spiel/beute.js`     |
| Wegsuche und Bewegung des Helden | `spiel/bewegung.js`  |
| Bewegung und Angriffe der Gegner | `spiel/gegner.js`    |
| Wo Boden ist                     | `spiel/karte.js`     |
| Levelwechsel                     | `spiel/level.js`     |
| Welt zu Bildschirm               | `grafik/sicht.js`    |
