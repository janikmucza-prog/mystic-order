# Karte: was wo liegt

```
index.html           nur Aufbau der Seite
klassenwahl.html     Startmenü: eigene Figuren, für eine neue die Klassenwahl; öffnet index.html und übergibt die Figur im Adressanhang
bilder/              gemalte Halle, Texturen, Objekte, Gegenstände und Figuren (je Figur ein Bilderbogen, Köpfe in bildnis/, Ausschnitte in masse.json)
app.webmanifest      Name und Symbol für den Home-Bildschirm
entwuerfe/           Konzept und Bildaufträge
css/                 Aussehen (basis: Spielbild und Leiste, menue: Charakter und Beutel, koennen: Fähigkeitenbäume, klassenwahl und figurenhalle: Startmenü)
src/laden.js         lädt zuerst Bilder und Maße, dann main.js
src/main.js          verdrahtet alles und hält die Spielschleife
src/kern/            Werkzeuge ohne Spielwissen: Rechnen, Ereignisse, Zeichenhilfen
src/daten/           reine Werte: Gegenstände, Fähigkeiten
src/daten/klassen/   je Klasse eine Datei: Werte, Größe und Gang und welche drei Bäume sie hat
src/daten/koennen/   je Klasse ein Ordner, darin je Fähigkeitenbaum eine Datei mit sechs Fähigkeiten
src/daten/gegner/    je Gegner eine Datei
src/daten/leute.js   Bewohner der Siedlung: was sie sagen, verkaufen und tun
src/daten/level/     je Level eine Datei: Gelände, Objekte, Gegner, Beute, Gefahren, Ausgänge
src/daten/teilstuecke/ Bausteine der Höhlen: Räume, Dekogruppen, wer und was darin wartet
src/spiel/           Regeln und Spielstand, ohne Bildschirm
src/spiel/verhalten/ je Verhaltensweise der Gegner eine Datei
src/spiel/hoehle/    baut Höhlen bei jedem Spiel neu: plan (Räume, Gänge), gelaende (graben), platzwart (freier Platz), einrichtung, bewohner
src/spiel/umwelt/    je Gefahr eines Ortes eine Datei: Flut, Bruch, Fallen, Gewitter, Leuchtfeuer, Herzschlag
src/grafik/          zeichnet den Stand, rechnet nichts am Spiel
src/grafik/themen/   je Levelthema eine Datei: Texturen, Licht, Nebel, Spuren am Boden
src/grafik/umwelt/   je Gefahr eine Datei: wie sie aussieht und leuchtet
src/grafik/figuren/  Figuren aus Bilderbögen: Richtung (acht), Ablauf (Stand, Schritt, Schlag, Zucken, Sturz), Bogen, Haltung, Gang
src/grafik/helden/   Der Held mit allem, was er trägt: aus Körper und Gegenstandsbildern malt das Spiel seinen Bogen selbst
src/klang/           erzeugt alle Geräusche ohne Klangdateien: synth (Bausteine), stoffe (Treffer), stimmen (Gegner), geraeusche (Rest), umgebung (Tropfen, Wind, Stöhnen), orte (was wo zu hören ist), hintergrund (spielt es ab), anschluss (wann)
src/ui/              Leiste, Menü, Fähigkeitenbäume, Eingabe, Zeichen der Fähigkeiten
src/ui/zeichen/      je Klasse eine Datei: die Zeichen ihrer Fähigkeiten
tests/               Tests der Spielregeln
werkzeuge/           Prüfung des Aufbaus, Bilder erzeugen, Gegenstände malen, freistellen und kacheln
werkzeuge/modelle/   je Themenkreis eine Datei: Blender-Modelle für Objekte und Wesen, Objekte gerendert mit rendere.py
werkzeuge/figuren/   Bilderbögen der Figuren in acht Richtungen: aus der Malerei wird ein Körper mit Gelenken; siehe LIESMICH.md dort
```

## Wer darf wen kennen

| Schicht | darf importieren aus          |
| ------- | ----------------------------- |
| kern    | kern                          |
| daten   | daten, kern                   |
| spiel   | spiel, daten, kern            |
| grafik  | grafik, spiel, daten, kern    |
| klang   | klang, spiel, daten, kern     |
| ui      | ui, klang, grafik, spiel, daten, kern |

Meldet die Spiellogik etwas nach außen, dann über `src/kern/ereignisse.js`
(`melde` und `bei`). Sie ruft die Oberfläche nie direkt auf.

## Anknüpfungen zum Erweitern

| Neu            | Eintragen in                                                                 |
| -------------- | ---------------------------------------------------------------------------- |
| Gegenstand     | `daten/gegenstaende.js` (`GRUND`), Auftrag in `entwuerfe/bildauftraege.md`, Bild malt `werkzeuge/male-gegenstaende.py <art>` |
| Wesen, das man bannen kann | `daten/wesen.js`, neue Tat auch in `spiel/taten.js`                 |
| Aussehen eines Gegenstands am Helden | `daten/tracht.js`: Länge, Griff, Haltung, Dicke. Das Aussehen kommt aus dem Bild. Helme und klobige Waffen brauchen eine Form (`werkzeuge/figuren/packe_formen.py`), ein Klingenpaar jede Klinge einzeln (`<name>-rechts`) |
| Rüstungsart am Helden | neues Kleid in `werkzeuge/figuren/gestalten/helden.py` und `entwuerfe/bildauftraege.md`, dann `male_helden.py` bis `packe_helden.py`; Zuordnung in `daten/tracht.js` |
| Eigenschaft für Funde | `daten/gegenstaende.js` (`ZUSAETZE`), Wert aus `daten/boni.js`        |
| Einzigartiges Stück | `daten/einzigartig.js`, Auftrag und Bild wie beim Gegenstand, Name ist die Kennung |
| Namen seltener Funde | `daten/namen.js`                                                       |
| Gegner         | eigene Datei in `daten/gegner/`, dort in `verzeichnis.js`; Bilderbogen in `bilder/figuren/` und Maße in `masse.json` (macht `werkzeuge/figuren/baue.py`), Kopf fürs Gefäß in `bilder/figuren/bildnis/` |
| Verhalten      | eigene Datei in `spiel/verhalten/`, dort in `verzeichnis.js`; Anschluss `k` in `spiel/gegner.js` |
| Level          | eigene Datei in `daten/level/`, dort in `verzeichnis.js`; Ausgang in einem anderen Level |
| Eingang (Höhle, Gruft, Loch) | `daten/eingaenge.js`, Modell in `werkzeuge/modelle/hoehlen.py`, Licht in `LEUCHTEN`; am Ausgang im Level unter `bild` nennen |
| Gebaute Höhle  | Level mit `bauplan` wie `daten/level/hoehle.js` (Fels) oder `aschegruft.js` (gemauert); neuer Raum in `daten/teilstuecke/hoehle.js` oder `gruft.js`, neue Dekogruppe in `daten/teilstuecke/gruppen.js` |
| Geländeform    | `spiel/grundriss.js` |
| Gefahr         | eigene Datei in `spiel/umwelt/` und in `grafik/umwelt/`, je dort in `verzeichnis.js`; im Level unter `umwelt` nennen |
| Levelthema     | eigene Datei in `grafik/themen/`, dort in `verzeichnis.js`; Bodenspuren in `grafik/flecken.js`, Mischböden unter `dazu` (`grafik/uebergang.js`), Wetter in `grafik/teilchen.js` |
| Objekt         | Modell in `werkzeuge/modelle/` oder Bild in `bilder/objekte/`, Maße in `masse.json` daneben; Licht, Flamme und Lichtsäule in `LEUCHTEN` in `grafik/objekte.js` |
| Luft (Staub, Funken, Glühwürmchen) | `grafik/luft.js`; Schwebendes vor dem Bild in `grafik/teilchen.js`, Dunst in `grafik/nebel.js` |
| Wasser, Bohlen | `grafik/wasser.js`, `grafik/bohlen.js`; im Thema einschalten |
| Stoff (Blut, Knochen, Salz) | `daten/stoffe.js` und Trefferklang in `klang/stoffe.js`; beim Gegner unter `stoff` nennen |
| Stimme         | `klang/stimmen.js`, beim Gegner unter `stimme` nennen |
| Geräusch       | `klang/geraeusche.js`; Auslöser in `klang/anschluss.js`. Geschosse und Zauber klingen von selbst, wenn der Name gleich ist |
| Hintergrundklang | je Levelthema in `klang/orte.js`, neuer Laut in `klang/umgebung.js`; danach `node werkzeuge/miss-klang.js` |
| Gangart        | `grafik/figuren/gang.js` |
| Blickrichtung, Tempo beim Umdrehen | `grafik/figuren/richtung.js` |
| Welches Bild wann zu sehen ist (Stand, Schritt, Schlag, Zucken, Sturz) | `grafik/figuren/ablauf.js`; die Lage der Bilder im Bogen kennt `grafik/figuren/bogen.js`; Flug und Aufschlag Gefallener in `grafik/leichnam.js` |
| Bewegung einer Figur | Gelenke in `werkzeuge/figuren/figuren.py`, Schläge in `hiebe.py`, Laufart in `gang.py`, dann `baue.py <name>` |
| Wie der Held eine fremde Waffe oder einen Schild hält | `werkzeuge/figuren/haltungen.py`, dann `packe_helden.py <klasse-kleid>` |
| Licht auf dem Helden | `grafik/helden/licht.js`: Licht, Schatten in Falten, Glanz auf Stahl, dunkle Kanten |
| Farbe von Handschuhen, Stiefeln und einzigartigen Rüstungen | `grafik/helden/faerbung.js`; Waffen und Schilde `relief.js`; was wo hängt `anlegen.js` |
| Rudel, Elite   | im Level unter `rudel` und `elite`; neue Eigenschaft in `daten/elite.js`, Wirkung in `spiel/elite.js` |
| Bewohner       | `daten/leute.js`, Bild als Objekt (`werkzeuge/modelle/leute.py`), Platz im Level unter `leute` |
| Zeichen auf der Übersichtskarte | `ui/uebersicht.js`; was aufgedeckt ist, weiß `spiel/erkundung.js` |
| Tafel im Spiel | Ansicht an `oeffne` in `ui/tafel.js` geben, wie in `ui/besuch.js` |
| Klasse         | eigene Datei in `daten/klassen/`, dort in `verzeichnis.js`; Bilder wie beim Gegner |
| Fähigkeit      | im Baum unter `daten/koennen/<klasse>/`, alle Felder erklärt `daten/faehigkeiten.js`; Zeichen in `ui/zeichen/<klasse>.js`; neue Wirkung im Anschluss `k` in `spiel/anschluss.js` |
| Bonus (Aura, Segen, dauerhaft) | `daten/boni.js`, wirkt in `spiel/boni.js` und dort, wo er abgefragt wird |
| Bild einer Zone | `grafik/zonen.js`; Zauberwirkung in `grafik/effekte.js`, Geschoss in `grafik/geschosse.js` |

## Wo eine Rechnung liegt

| Frage                            | Datei                |
| -------------------------------- | -------------------- |
| Schaden, Verteidigung, Höchstwerte | `spiel/werte.js`     |
| Zielen mit gezogenem Finger, wen es trifft | `ui/zielen.js`, `zielBei` in `spiel/ziele.js` |
| Steuerkreuz, Pause, Einstellungen, Leistungstest | `ui/steuerkreuz.js`, `ui/pause.js`, `ui/einstellungen.js`, `ui/leistung.js` |
| Durch einen Eingang gehen: wo hinein, wo davor, was Fels versperrt | `spiel/eingang.js`, Ablauf in `spiel/uebergang.js`; Bild, Name und Antippen in `grafik/oeffnung.js` |
| Bannen: wer reif ist, wie lange die Kette zieht | `spiel/bannen.js` |
| Gebundene Wesen, Groll, Losreißen, Freilassen | `spiel/gefaess.js`, ihre Boni in `spiel/gaben.js`, ihre Taten in `spiel/taten.js` |
| Zufallsgegenstände, Chancen je Seltenheit | `spiel/gegenstand.js` |
| Platz im Beutel, Größen          | `spiel/fachwerk.js`  |
| Vergleich mit dem Angelegten     | `spiel/vergleich.js`, Anzeige `ui/stuecke.js` |
| Held mit Ausrüstung ringsum      | `ui/puppe.js`, Anordnung in `css/menue.css` (`.puppe`) |
| Schwebendes Fenster am Gegenstand | `ui/infofenster.js`, für Beutel, Händler und Truhe |
| Gemalte Bilder der Gegenstände   | `ui/gegenstandsbild.js`, Dateien in `bilder/gegenstaende/` |
| Anlegen, Ablegen, Benutzen       | `spiel/inventar.js`  |
| Namen und Figurenplätze          | `spiel/klassenwahl.js` |
| Eigene Figuren in der Halle, Löschen mit Rückfrage | `ui/figurenhalle.js`, `css/figurenhalle.css` |
| Treffer und Schaden              | `spiel/kampf.js`     |
| Fähigkeit auslösen               | `spiel/faehigkeit.js`, was sie tun kann in `spiel/anschluss.js` |
| Punkte, Voraussetzungen, Ränge, gegenseitige Stärkung, Umlernen | `spiel/koennen.js` |
| Zahlen, die der Baum anzeigt     | `spiel/auskunft.js`  |
| Belegung der Leiste, Grundangriff | `spiel/leiste.js`   |
| Diener, Zonen am Boden           | `spiel/diener.js`, `spiel/zonen.js` |
| Leben der Gegner je Grad         | `volleLeben` in `spiel/elite.js` |
| Gift, Fluch, Stärkung über Zeit  | `spiel/wirkung.js`   |
| Flug und Treffer von Geschossen  | `spiel/geschosse.js` |
| Wer gespielt wird, Startwerte    | `spiel/held.js`      |
| Schatztruhen                     | `spiel/schatz.js`    |
| Fallenlassen und Aufheben        | `spiel/beute.js`     |
| Wegsuche und Sichtlinie          | `spiel/wegsuche.js`  |
| Ausholen, Treffpunkt, Schlagdauer | `spiel/schlag.js` |
| Rückstoß, Zucken, Taumeln, wie weit Gefallene fliegen | `spiel/treffer.js`  |
| Stillstand und Beben beim Einschlag, langsame Zeit nach Siegen | `spiel/wucht.js` |
| Härte der Gegner je Grad         | `haerteVon` in `spiel/werte.js` |
| Aufstellung, Größe der Rudel     | `spiel/aufstellung.js` |
| Abstand der Gegner voneinander   | `spiel/gedraenge.js` |
| Werte der Elite-Gegner           | `spiel/elite.js`     |
| Wirkung und Dauer der Tränke     | `spiel/trank.js`     |
| Sterben, Leichname, Erwachen     | `spiel/tod.js`       |
| Speichern und Laden              | `spiel/spielstand.js`, Figurenliste in `spiel/klassenwahl.js` |
| Preise und Ware                  | `spiel/handel.js`    |
| Einstieg: worauf die Hand neuen Spielern zeigt | `spiel/einstieg.js`, gezeichnet von `ui/einstieg.js` |
| Wegsteine und Reisen, Auflösen im Licht | `spiel/wegstein.js`, `spiel/uebergang.js`, gemalt in `grafik/wegstein.js`, `grafik/reiselicht.js` |
| Weltkarte | `ui/weltkarte.js`, Lage der Orte und Seite ihrer Namen in `daten/weltkarte.js` |
| Wohin Namensschilder der Beute ausweichen | `grafik/schildplatz.js` |
| Höhere Schwierigkeitsgrade (Fluten) | `daten/fluten.js`, `spiel/flut.js`, Wahl in `ui/fluten.js` |
| Truhe, Rückkehrportal, Ansprechen | `spiel/truhe.js`, `spiel/portal.js`, `spiel/leute.js` |
| Bewegung des Helden              | `spiel/bewegung.js`  |
| Bewegung und Angriffe der Gegner | `spiel/gegner.js`    |
| Wo Boden ist                     | `spiel/karte.js`, Formen in `spiel/grundriss.js` |
| Gefahren eines Ortes             | `spiel/umwelt.js` und `spiel/umwelt/` |
| Stärke nach Schwierigkeitsgrad   | `spiel/werte.js` (`staerkeVon`) |
| Levelwechsel                     | `spiel/level.js`     |
| Verlauf und Höhe der Wände       | `grafik/wandlinie.js`, gemalt in `grafik/mauer.js` |
| Welt zu Bildschirm               | `grafik/sicht.js`    |
