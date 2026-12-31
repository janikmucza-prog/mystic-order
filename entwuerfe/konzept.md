# PROMPT: „Mystic Order“ – ein düsteres Action-Rollenspiel für iPad

> **Übergabe an einen laufenden Chat:** Dies ist das Konzept für unser Spiel. Es heißt jetzt **Mystic Order**. Falls es hier schon Code oder Entwürfe gibt: Verwirf nichts. Vergleiche zuerst den Stand mit diesem Konzept, nenne mir in einer kurzen Liste, was passt, was fehlt und was sich widerspricht, und warte auf meine Entscheidung. Die Vorgabe „Beginne nur mit Schritt 1“ gilt nur, wenn noch nichts gebaut ist.

Du bist Lead Game Designer und Senior Game Developer. Baue mit mir **Mystic Order**, ein eigenständiges isometrisches Action-Rollenspiel mit Klassenwahl, prozeduralen Karten, zufälliger Beute und drei Schwierigkeitsgraden.

**Eigenständigkeit ist Pflicht:** Verwende keine Namen, Figuren, Orte, Texte, Grafiken, Klänge, Karten oder Gegenstände aus bestehenden Spielen. Alles, was hier nicht festgelegt ist, erfindest du neu und passend zur Welt.

**Technik (bei Bedarf ändern):** TypeScript, HTML5 Canvas oder Phaser, Vite. Zielgerät ist das **iPad** im Querformat, spielbar in Safari und als Web-App auf dem Home-Bildschirm, auch offline. Einzelspieler, Touch zuerst; Tastatur, Trackpad und Gamepad optional. Ziel: 60 FPS bei 60 aktiven Monstern. Automatisch speichern, sobald die App in den Hintergrund geht. Alle Spielwerte liegen in JSON-Dateien, nie fest im Code.

---

## 1. Welt und Stil

**Kernidee:** Geheime Orden beherrschen die Welt Vaerun, indem sie uralte Wesen binden und deren Kräfte als Werkzeug der Macht benutzen. Das Volk hält Ernten, Träume, Gesetze, Wetter und Tageslicht für natürlich. In Wahrheit wird alles gelenkt.

### 1.1 Der Mystic Order
Über fünf sichtbaren Orden steht ein verborgener Rat: der **Mystic Order**. Er hat sechs Stühle. Fünf gehören den Großmeistern, der sechste gilt als leer.

| Akt | Orden | Fassade | Gebundenes Wesen | Geheime Kontrolle |
|---|---|---|---|---|
| 1 | Salzkonvent | Händler und Armenspeiser | Mutter Lauge | Wasser und Nahrung: Wer aufbegehrt, dessen Brunnen versalzen |
| 2 | Bund der Lamelle | Heiler | Der Vielhut | Träume: Sporen in Heilmitteln pflanzen Gehorsam ein |
| 3 | Stilles Kollegium | Gelehrte und Richter | Ohnemund | Erinnerung: unbequeme Menschen und Ereignisse werden vergessen |
| 4 | Kettengilde | Baumeister und Boten | Die Nabe | Himmel und Wege: Wetter, Reisen und Nachrichten |
| 5 | Lichtwacht | Priester | Ysmaar, die begrabene Sonne | Tageslicht und Glaube: Das Licht wird nach Treue zugeteilt |

### 1.2 Die Bindung
- Ein Wesen wird durch **Wahren Namen**, **Siegel** und **Opfer** gebunden. Fehlt eines davon, bricht die Bindung.
- Das Opfer sind Erinnerungen und Lebensjahre ahnungsloser Menschen. Das ist das dunkelste Geheimnis der Orden.
- Gebundene Wesen leiden. Ihr Schmerz sickert in die Umgebung und erzeugt die Monster.
- Die Wesen sind weder gut noch böse. Jedes hat eigene Ziele und spricht mit dem Spieler.

### 1.3 Der Spieler
Der Spieler ist ein **Entbundener**: ein früherer Adept, dessen Erinnerung gelöscht werden sollte. Das Ritual misslang, und ein Bruchstück eines Wesens blieb in ihm zurück. Darum kann er Siegel sehen und Bindungen verändern.

### 1.4 Enthüllungen
1. **Akt 1:** Die Hungersnot ist kein Fluch, sondern eine Strafe des Salzkonvents.
2. **Akt 2:** Die Widerstandsgruppe des Spielers wird von einem Orden gelenkt.
3. **Akt 3:** Im Archiv steht der Name des Spielers unter den Erfindern des Opferrituals.
4. **Akt 4:** Der sechste Stuhl war nie leer. Dort sitzt die Mentorfigur, die den Spieler gerettet hat.
5. **Akt 5:** Ysmaar selbst lehrte die Orden das Binden. Auch die Großmeister sind Gebundene.

Erzähle über Dialoge, abgefangene Briefe, Verhöre und Umgebung, nicht über lange Texttafeln. Lege in jedem Akt mindestens drei Hinweise auf die nächste Enthüllung aus.

### 1.5 Stil
- **Darstellung:** isometrisch im Verhältnis 2:1, Figuren als vorgerenderte Sprites mit 8–16 Blickrichtungen und 25 Bildern pro Sekunde, sichtbare Körnung, harte Schatten, kleiner Lichtkreis um den Spieler. Alle Grafiken neu entworfen.
- **Farben:** tiefes Petrol, Schiefer, Knochenweiß; glühendes Bernstein nur für gebundene Macht (Siegel, Beute, Lernbares); Karmin nur für Gefahr. Ausführlich in Abschnitt 15.
- **Formen:** Salzkrusten, Pilzlamellen, Ketten, Glassplitter, rissiges Metall.
- **Klang:** tiefe Glocken, Reibung, Atem, wenig Melodie. Jede Beutestufe hat einen eigenen Ton.

## 2. Spielschleife

1. In der Siedlung vorbereiten: handeln, reparieren, Truhe, Aufträge.
2. Gebiet erkunden, Gruppen bekämpfen, Beute aufheben.
3. Stufe steigern, Punkte verteilen, Ausrüstung verbessern.
4. Machenschaften aufdecken, Großmeister und gebundenes Wesen stellen, über dessen Schicksal entscheiden.
5. Nach Akt 5 höherer Schwierigkeitsgrad; danach gezieltes Farmen.

## 3. Charakterauswahl

Bildschirm: sechs Figuren stehen um einen Riss im Boden. Bei Auswahl tritt die Figur ins Licht und zeigt Rolle, Schwierigkeit, Startwerte und drei Fertigkeitsbäume. Danach Name (2–15 Zeichen), optional **Hardcore** (Tod ist endgültig). Mindestens 8 Speicherplätze.

| Klasse | Rolle | STR | GES | VIT | ENE | Leben | Mana | Leben/Stufe | Mana/Stufe |
|---|---|---|---|---|---|---|---|---|---|
| Glockenschmied | Nahkampf, Tank | 30 | 15 | 30 | 10 | 65 | 12 | 3 | 1 |
| Gezeitenruferin | Magie, Kontrolle | 12 | 20 | 18 | 35 | 42 | 40 | 1 | 2,5 |
| Dornenjäger | Fernkampf, Fallen | 18 | 32 | 20 | 15 | 50 | 18 | 2 | 1,5 |
| Schwarmhirte | Beschwörung | 15 | 20 | 22 | 28 | 48 | 32 | 1,5 | 2 |
| Spiegeltänzerin | Tempo, Kritisch | 22 | 30 | 22 | 11 | 54 | 15 | 2,5 | 1 |
| Sternenleser | Hybrid, Flüche | 18 | 20 | 20 | 27 | 46 | 32 | 2 | 2 |

### Herkunft in den Orden

| Klasse | Früheres Amt | Persönliches Geheimnis |
|---|---|---|
| Glockenschmied | goss Siegelglocken der Kettengilde | eine seiner Glocken hält noch immer ein Wesen gefangen |
| Gezeitenruferin | Quellwächterin des Salzkonvents | vergiftete auf Befehl ihr Heimatdorf |
| Dornenjäger | Kräuterjäger des Bundes der Lamelle | lieferte Flüchtige als Opfer aus |
| Schwarmhirte | Pfleger gefangener Kleinwesen | sein Schwarm ist ein geflohenes Wesen |
| Spiegeltänzerin | Spionin des Stillen Kollegiums | trägt das Gesicht eines ausgelöschten Menschen |
| Sternenleser | Sterndeuter der Lichtwacht | sagte die eigene Auslöschung voraus |

Jede Klasse erhält eigene Dialoge mit ihrem früheren Orden und einen persönlichen Auftrag je Schwierigkeitsgrad.

### Wirkung der Attribute
- **Stärke (STR):** Voraussetzung für schwere Ausrüstung; +1 % Nahkampfschaden je Punkt.
- **Geschick (GES):** +5 Angriffswert und +0,25 Verteidigung je Punkt; +1 % Fernkampfschaden; Blockchance.
- **Vitalität (VIT):** +2 bis +4 Leben je Punkt (Magier 2, Hybride 3, Nahkampf 4), +1 Ausdauer.
- **Energie (ENE):** +1,5 bis +2 Mana je Punkt.

**Pro Stufe:** 5 Attributpunkte, 1 Fertigkeitspunkt. Maximalstufe 99. Aufträge geben je Schwierigkeitsgrad zusätzlich 4 Fertigkeitspunkte und 5 Attributpunkte. Eine kostenlose Neuverteilung je Schwierigkeitsgrad, weitere über seltene Zutaten.

## 4. Fertigkeiten

Je Klasse 3 Bäume mit 6 Fertigkeiten, freigeschaltet auf Stufe 1 / 6 / 12 / 18 / 24 / 30. Maximal 20 investierte Punkte je Fertigkeit; Ausrüstung darf darüber hinaus erhöhen. Investierte Punkte erfordern Charakterstufe ≥ Freischaltstufe + Punkte − 1.

| Klasse | Baum | Fertigkeiten (Stufe 1 → 30) |
|---|---|---|
| Glockenschmied | Hammer | Dröhnhieb, Rissstoß, Ambosssprung, Kettenschwung, Schmelzschlag, Letzter Glockenschlag |
| | Klang (Auren) | Grundton, Schutzklang, Zornhall, Gegenklang, Heilfrequenz, Totenstille |
| | Schmiede | Glutbeschlag, Schildguss, Funkenamboss, Panzernaht, Wandelnder Ofen, Meisterguss |
| Gezeitenruferin | Flut (Kälte) | Frostgischt, Eisschelle, Springflut, Reifwand, Tiefensog, Polarwoge |
| | Dampf (Feuer) | Siedestrahl, Dampfwolke, Geysir, Kesselplatzen, Glutregen, Weißer Druck |
| | Mond | Ebbeschritt, Mondhaut, Manazug, Gezeitenwechsel, Spiegelsee, Neumond |
| Dornenjäger | Bolzen | Doppelbolzen, Durchschuss, Splitterbolzen, Querschläger, Hagelfächer, Herzsucher |
| | Ranken (Fallen) | Schlingfalle, Dornenteppich, Peitschranke, Saatmine, Würgegarten, Eiserner Hain |
| | Gift | Giftspitze, Sporensack, Fäulnis, Lähmsaft, Ansteckung, Schwarze Blüte |
| Schwarmhirte | Schwarm | Stechwolke, Käferläufer, Zündwespen, Fressrausch, Wanderplage, Himmel aus Flügeln |
| | Königin | Larvendiener, Brutpfleger, Panzerdrohne, Lockduft, Königinnenruf, Lebender Stock |
| | Chitin | Harte Schale, Säureblut, Häutung, Stachelpanzer, Kokon, Metamorphose |
| Spiegeltänzerin | Klingen | Kreuzschnitt, Klingenlauf, Parade, Wirbelschritt, Nachbild-Hieb, Tausend Schnitte |
| | Spiegelbilder | Trugbild, Platztausch, Doppelgänger, Blendung, Gefolge, Leeres Spiegelkabinett |
| | Scherben | Splitterwurf, Glashaut, Scherbenfeld, Rückstrahlung, Splittersturm, Bruchpunkt |
| Sternenleser | Blitz | Funkenbahn, Sternfaden, Ladungsfeld, Kettenlicht, Sturmbild, Gewitterkrone |
| | Gravitation | Druckpunkt, Schwebestein, Anziehung, Schwere Zone, Umlaufbahn, Kollaps |
| | Omen (Flüche) | Schwaches Omen, Zehrung, Offene Wunde, Irrstern, Geteiltes Leid, Finsternis |

**Regeln**
- Lege für jede Fertigkeit Beschreibung, Manakosten, Abklingzeit, Schadensart, Radius und Wachstum fest.
- Richtwert Schaden: `Basis × (1 + 0,18 × (Punkte − 1))`; Manakosten wachsen um 5 % je Punkt.
- **Synergien:** Zwei verwandte Fertigkeiten je Hauptfertigkeit geben je investiertem Punkt +6 % Schaden.
- Nur Fertigkeiten ab Stufe 24 haben Abklingzeiten (3–30 s). Sonst begrenzen Mana und Tempo.
- Diener: höchstens 8; sie erben 40 % der Widerstände des Spielers.
- Jeder Baum muss allein bis zum Ende des zweiten Schwierigkeitsgrads tragen.

### 4.1 Fertigkeitsbildschirm: die „Siegeltafel“

Klassisches Gefühl der Action-Rollenspiele um das Jahr 2000: düster, schwer, handgemacht, sofort lesbar. **Gestaltung, Symbole, Rahmen und Anordnung sind vollständig eigene Entwürfe.** Kopiere keinen Bildschirm eines bestehenden Spiels.

**Aufbau**
- Ein Knopf am Bildschirmrand (Tastatur: T) öffnet die Tafel auf der rechten Bildschirmhälfte. Links läuft das Spiel weiter.
- Eine hohe Platte aus angelaufenem Kupfer und Schiefer, durchzogen von einem Riss, aus dem Bernsteinlicht dringt. Je Klasse eigenes Material: Glockenbronze, Salzkristall, Rinde, Chitin, Spiegelglas, Sternkarte.
- Drei Seiten, eine je Baum. Umschalten über drei **Wachssiegel am unteren Rand**; beim Wechsel dreht sich die Platte in 0,25 s.
- Oben ein Zählwerk mit gravierten Ziffern für freie Fertigkeitspunkte. Es glimmt, solange Punkte frei sind.
- Raster: 3 Spalten × 6 Reihen. Links am Rand steht je Reihe die nötige Stufe: 1, 6, 12, 18, 24, 30.

**Voraussetzungen**
F1 bis F6 sind die sechs Fertigkeiten eines Baums in der Reihenfolge der Tabelle. Sp. = Spalte.

| Muster | F1 | F2 | F3 | F4 | F5 | F6 | Verbindungen |
|---|---|---|---|---|---|---|---|
| A (1. Baum) | Sp. 2 | Sp. 1 | Sp. 2 | Sp. 1 | Sp. 3 | Sp. 2 | F1→F3, F2→F4, F3→F5, F3+F4→F6 |
| B (2. Baum) | Sp. 1 | Sp. 3 | Sp. 1 | Sp. 3 | Sp. 2 | Sp. 2 | F1→F3, F2→F4, F3+F4→F5, F5→F6 |
| C (3. Baum) | Sp. 3 | Sp. 2 | Sp. 1 | Sp. 3 | Sp. 1 | Sp. 3 | F1→F4, F2→F3, F3→F5, F4→F6 |

Eine Fertigkeit ist lernbar, wenn die Stufe erreicht ist und **jede** verbundene Vorstufe mindestens 1 investierten Punkt hat. Punkte durch Ausrüstung zählen dafür nicht.

**Symbole**
- Achteckige Siegel, 64×64 Pixel, wie in Metall geprägt. Ein Motiv, eine klare Silhouette, keine Schrift.
- Farbe des Motivs zeigt die Schadensart: Physisch Knochenweiß, Feuer Rostrot, Kälte Blassblau, Blitz Hellgelb, Gift Moosgrün, Arkan Violett.
- Verbindungen sind Ketten. Beim Erfüllen einer Voraussetzung läuft ein Glutfunke die Kette entlang.
- Kleine Zahl in einer Metallplakette unten rechts: Gesamtstufe. Blau, wenn Ausrüstung sie erhöht.

| Zustand | Darstellung |
|---|---|
| Gesperrt | mattes Blei, Kette dunkel, kleines Schloss |
| Lernbar | Rand pulsiert langsam in Bernstein |
| Gelernt | Prägung leuchtet, Kette ist warm |
| Maximum (20) | Siegel aufgebrochen, Licht tritt aus |
| Nicht nutzbar (Waffe, Mana) | rötlicher Schleier |

**Tooltip**
Dunkle Tafel, 280–340 Pixel breit, immer vollständig im Bild. Reihenfolge: Name, kurzer Erzähltext, Schadensart, aktuelle Stufe mit Werten, nächste Stufe mit Werten (Verbesserungen grün), Manakosten, Abklingzeit, Synergien mit aktuellem Bonus, fehlende Voraussetzungen in Rot.

**Bedienung per Touch**
- Antippen wählt ein Siegel und zeigt den Tooltip. Ein Plus-Knopf darin investiert 1 Punkt, langes Drücken 5 Punkte.
- Siegel auf einen der Fertigkeitsknöpfe ziehen belegt ihn. Wischen wechselt den Baum.
- Trefferfläche je Siegel mindestens 44×44 Punkt. Nichts darf nur über Schweben des Mauszeigers erreichbar sein.

**Bedienung mit Maus und Tastatur (optional)**
- Linksklick investiert 1 Punkt, Umschalt+Klick 5 Punkte. Beides ist bis zum Schließen der Tafel widerrufbar.
- Mauszeiger über einem Siegel und F1–F8 belegt die Schnellwahl.
- Zwei aktive Plätze unten im Bild (linke und rechte Maustaste). Klick darauf fächert alle gelernten Fertigkeiten als Bogen auf, sortiert nach Baum.
- Vollständig auch per Tastatur und Gamepad bedienbar.

**Klang:** Metall auf Stein beim Öffnen, tiefer Prägeschlag beim Investieren, Glockenton beim Erreichen von 20 Punkten.

**Abnahme:** Prüfe die Tafel im Querformat bei 1024×768, 1180×820 und 1366×1024 Punkt. Alle fünf Zustände müssen auch in Graustufen unterscheidbar sein. Baumlayout und Verbindungen kommen aus `skills.json`.

## 5. Kampfregeln

**Trefferchance (nur Waffenangriffe, Zauber treffen immer)**
`Chance = 100 × AW / (AW + VW) × 2 × AngreiferStufe / (AngreiferStufe + ZielStufe)`, begrenzt auf 5–95 %.
AW = Angriffswert, VW = Verteidigungswert.

**Schadensreihenfolge**
1. Waffenschaden würfeln, Prozentboni addieren, dann multiplizieren.
2. Elementarschaden getrennt addieren.
3. Kritischer Treffer: ×2, maximal 75 % Chance.
4. Block: verhindert den Treffer, maximal 75 %; beim Laufen ein Drittel.
5. Prozentuale Reduktion (Widerstand), dann feste Reduktion. Mindestschaden 1.

| Schadensart | Besonderheit |
|---|---|
| Physisch | Reduktion durch Ausrüstung, maximal 50 % |
| Feuer | hoher Direktschaden, 2 s Nachbrennen |
| Kälte | verlangsamt um 30 %; auf Bosse halbe Dauer |
| Blitz | große Spanne zwischen Minimum und Maximum |
| Gift | wirkt über Zeit, tötet Spieler nicht, lässt 1 Leben |
| Arkan | selten, kaum Resistenzen, dafür geringerer Schaden |

- **Widerstände:** Spieler maximal 75 %, mit Spezialausrüstung 90 %. Malus: 0 / −40 / −100 je Schwierigkeitsgrad.
- **Immunität:** Monster ab 100 % Widerstand. Durchdringung wirkt gegen Immune nur zu 20 %.
- **Tempo:** Angriffs-, Zauber-, Block- und Erholungstempo wirken über Stufen (Breakpoints) bei 0 / 10 / 20 / 35 / 55 / 80 / 120 %. Jede Stufe spart einen Frame bei 25 Logik-Ticks pro Sekunde.
- **Trefferreaktion:** ab 1/12 des Maximallebens als Einzelschaden wird die Figur kurz unterbrochen.
- **Lebensraub:** höchstens 10 % des physischen Schadens; auf Schwierigkeitsgrad 2 halbiert, auf 3 gedrittelt.
- **Ausdauer:** Rennen verbraucht sie, Gehen und Stehen füllen sie auf.

**Tod:** Ausrüstung bleibt am Leichnam und muss geholt werden. Goldverlust 10 %. XP-Verlust 0 / 5 / 10 % der aktuellen Stufe, nie ein Stufenverlust; Bergen des Leichnams gibt 75 % davon zurück.

## 6. Schwierigkeitsgrade und Fortschritt

| Grad | Monsterstufen Akt 1 / 2 / 3 / 4 / 5 | Spielerstufe am Ende (Ziel) |
|---|---|---|
| Dämmerung | 1–7 / 8–14 / 15–21 / 22–28 / 29–35 | ca. 38 |
| Finsternis | 36–40 / 41–45 / 46–50 / 51–55 / 56–60 | ca. 60 |
| Abgrund | 61–65 / 66–70 / 71–75 / 76–80 / 81–85 | ca. 75 |

**XP je Monster der Stufe m:** `8 + 3m + 0,6m²`
**XP zur nächsten Stufe L:** `(20 + 3L + 0,01L²) × 1,09^max(0, L−70) × MonsterXP(L)`
**Stufendifferenz:** bis 5 Stufen volle XP, danach −10 % je weiterer Stufe, mindestens 5 %.

| Stufe | XP zur nächsten | ≈ gleichstufige Gegner |
|---|---|---|
| 1 | 267 | 23 |
| 10 | 4.998 | 51 |
| 30 | 75.922 | 119 |
| 50 | 323.310 | 195 |
| 70 | 881.082 | 279 |
| 80 | 3.135.602 | 767 |
| 90 | 10.683.117 | 2.079 |
| 98 | 27.768.729 | 4.579 |

## 7. Karten

Jeder Akt hat eine sichere Siedlung und 8 Kampfgebiete. Gebiete werden je Sitzung aus einem Seed neu erzeugt; derselbe Seed ergibt immer dieselbe Karte. Das 8. Gebiet ist die Bossarena.

| Akt | Siedlung | Gebiete |
|---|---|---|
| 1 Salzmarsch | Pfahlheim | Brackwiesen, Krustenpfad, Ertrunkener Hof, Salzstollen*, Reusenwald, Wrackfeld, Leuchtturmkeller*, Kammer der Lauge |
| 2 Sporenwald | Lamellenruh | Moderweg, Hutdickicht, Myzelgrube*, Blasser Hain, Köhlerdorf, Sporenschlot*, Wurzelgericht, Fruchtkörper |
| 3 Versunkene Archivstadt | Trockendock Neun | Schwemmgassen, Tintenkanal*, Lesesaalruinen, Registerhalle*, Brückenviertel, Siegelbad*, Stille Magazine*, Letzter Katalog |
| 4 Kettenhimmel | Ankerplatz | Hängepfade, Gliederschmiede, Windzellen*, Schwebende Äcker, Rostkrone, Glockengrab*, Sturmsteg, Nabe der Ketten |
| 5 Begrabene Sonne | Schattenlager | Glasrinde, Schlackefluss, Aschenadern*, Haus der Zungen*, Strahlenbruch, Lichtgräber*, Korona, Das sprechende Herz |

\* = Innengebiet oder Dungeon

**Generierung**
- Außen: Kacheln 80×80 bis 140×140, Rauschen plus vorgefertigte Bausteine, ein garantierter Hauptweg.
- Innen: 12–25 Räume über Raumgraph, 20 % Schleifen, 2–4 Sackgassen mit Belohnung.
- Prüfe jede Karte per Wegsuche: Eingang, Ausgang, Wegstein und Auftragsziel müssen erreichbar sein, sonst neu erzeugen.
- Ausgang mindestens 60 % der Kartendiagonale vom Eingang entfernt.
- Je Gebiet: 1 Wegstein (in Gebiet 2, 4, 6, 7), 1–3 Schreine, 4–10 Behälter, 30 % Chance auf eine Nebenhöhle.
- Schreine wirken 90 s: +50 % XP, +100 % Manaregeneration, +20 % Tempo, +30 Widerstände oder +40 % Schaden.
- Nebel des Krieges und zuschaltbare, halbtransparente Übersichtskarte. **Rückkehrrolle** öffnet ein Portal zur Siedlung.

**Aufträge:** 4 je Akt (Hauptauftrag, zwei Nebenaufträge, Aktboss). Ein Nebenauftrag je Akt deckt immer eine Machenschaft auf: Sabotage, Erpressung, Unterwanderung, Fälschung oder Opferhandel. Belohnungen: Fertigkeitspunkt, Attributpunkte, garantierter seltener Gegenstand, neuer Händlerdienst.

## 8. Monster

**Grundwerte für Stufe m**
- Leben: `12 + 4m + 0,55m²`
- Durchschnittsschaden je Treffer: `2 + 0,9m + 0,012m²` (Streuung ±25 %)
- Verteidigung: `10 + 8m`, Angriffswert: `20 + 10m`

| Stufe | Leben | Schaden | XP |
|---|---|---|---|
| 1 | 17 | 3 | 12 |
| 10 | 107 | 12 | 98 |
| 20 | 312 | 25 | 308 |
| 35 | 826 | 48 | 848 |
| 60 | 2.232 | 99 | 2.348 |
| 85 | 4.326 | 165 | 4.598 |

| Rang | Stufe | Leben | Schaden | XP | Besonderheit |
|---|---|---|---|---|---|
| Normal | +0 | ×1 | ×1 | ×1 | – |
| Champion (Gruppe zu 3) | +2 | ×2,5 | ×1,4 | ×3 | 1 Eigenschaft |
| Anführer (mit 4 Gefolgsleuten) | +3 | ×4 | ×1,6 | ×5 | 1 / 2 / 3 Eigenschaften je Grad |
| Gefolge | +3 | ×1,6 | ×1,2 | ×1,5 | erbt 1 Eigenschaft |
| Aktboss | +3 | ×25 | ×2 | ×20 | 3 Phasen |

**Verhalten (je Akt 5 Arten entwerfen, jeder Typ mindestens einmal pro Akt)**
- **Schwärmer:** Leben ×0,5, schnell, 8–12 Stück.
- **Brecher:** Leben ×1,8, langsam, angekündigter schwerer Schlag.
- **Schütze:** Leben ×0,7, hält Abstand, flieht bei Nähe.
- **Rufer:** Leben ×0,8, belebt oder ruft Verbündete, hat Vorrang.
- **Lauerer:** Leben ×0,9, verborgen, greift von der Seite an.

**Eigenschaften der Anführer:** Rasend (+30 % Tempo), Steinern (+50 % physische Reduktion), Glutkern (explodiert nach 1 s Ankündigung), Frosthauch, Geladen (Funken bei Treffern), Manazehrer, Springer (Teleport alle 4 s), Fluchträger, Vielstrahl (nur Fernkampf), Geistschild (+40 Widerstände).
Verboten: Vielstrahl + Geladen sowie Rasend + Glutkern + Fluchträger.

**Dichte:** etwa 70 normale Monster, 2 Championgruppen und 2 Anführer je Gebiet. Gruppen von 3–8 mit gemischten Rollen. Keine Monster im Umkreis von 15 Kacheln um den Eingang.
**Immunitäten:** Grad 1 keine, Grad 2 etwa 10 %, Grad 3 etwa 35 % der Arten; nie mehr als zwei je Monster und nie ein ganzes Gebiet gegen dasselbe Element.

**Ordensgegner:** Mindestens 2 der 5 Arten je Akt sind Menschen des dortigen Ordens (etwa Siegelwachen, Verhörer, Binder), die übrigen sind vom Leid des Wesens verformt. **Binder** sind Rufer: Stirbt der Binder, werden seine Wesen für 5 s neutral.

**Aktbosse:** Jeder Kampf hat drei Phasen: (1) Der Großmeister lenkt das Wesen, (2) das Wesen kämpft in Ketten, der Spieler zerstört 3 Siegel, (3) die Bindung reißt.

| Akt | Großmeister | Wesen | Besondere Mechanik |
|---|---|---|---|
| 1 | Prior Hald Senkblei | Mutter Lauge | Salzkruste aufbrechen; die Arena wird geflutet |
| 2 | Ärztin Mirelle Faulgold | Der Vielhut | Sporenkörper heilen ihn, bis man sie zerstört |
| 3 | Richter Ossian Vell | Ohnemund | löscht zeitweise eine Fertigkeit aus der Leiste |
| 4 | Baumeisterin Quill Eisenrast | Die Nabe | zieht Ketten ein; die Arena wird kleiner |
| 5 | Der Sechste Stuhl | Ysmaar | wechselt Elemente, imitiert die meistgenutzte Fertigkeit, letzte Phase in Dunkelheit |

Jeder schwere Angriff wird mindestens 0,6 s sichtbar angekündigt.

### 8.1 Gebundene Wesen als Spielmechanik

**Schicksalswahl nach jedem Aktboss** (gilt je Schwierigkeitsgrad):

| Wahl | Sofortige Wirkung | Folge für die Welt |
|---|---|---|
| Befreien | +1 Fertigkeitspunkt | Das Gebiet heilt, das Wesen kehrt später als Verbündeter oder Rivale zurück |
| Binden | das Wesen wird als Pakt nutzbar | Der Spieler übernimmt die Kontrolle, Bewohner fürchten ihn |
| Vernichten | 1 garantierter einzigartiger Gegenstand | Die Kraft verschwindet aus der Welt, das Gebiet verödet |

**Pakte**
- Nur 1 Pakt ist aktiv. Wechsel nur in der Siedlung.
- Neben den fünf großen Wesen gibt es 15 kleinere. Sie werden von besiegten Anführern gebunden: Leben unter 15 %, Bindungssiegel einsetzen, 3 s kanalisieren. Bindungssiegel sind Verbrauchsgegenstände; Anführer lassen sie zu 5 % zusätzlich fallen.
- Jeder Pakt hat eine passive Wirkung, eine aktive Kraft (60–120 s Abklingzeit) und einen **Preis**.
- Pakte wachsen von Rang 1 bis 5. Ein Pakt darf das Räumtempo höchstens um 15 % erhöhen.

| Großes Wesen | Passiv (Rang 1 → 5) | Aktiv | Preis |
|---|---|---|---|
| Mutter Lauge | +5 → 15 % Kälteschaden | Flutwelle | Tränke heilen 15 % weniger |
| Der Vielhut | +1 → 3 % Leben je Sekunde außerhalb des Kampfes | Schlafsporen | −10 Feuerwiderstand |
| Ohnemund | +5 → 15 % XP | Gegner vergessen den Spieler für 4 s | ein zufälliger Schrein je Gebiet bleibt stumm |
| Die Nabe | +4 → 12 % Lauftempo | zieht Gegner zusammen | −10 % Ausdauer |
| Ysmaar | +4 → 12 % Elementarschaden | Lichtsäule | −10 Widerstand gegen alles |

**Einfluss (0–100):** Pakte nutzen und Wesen binden erhöht ihn, Befreien und Opfer retten senkt ihn. Ab 50 bieten Orden geheime Verträge und Händlerware an. Ab 80 versucht das Wesen, den Spieler zu lenken: Es stellt Forderungen, die er annehmen oder unter Nachteilen ablehnen kann. Die Steuerung wird ihm nie entzogen.

**Verdacht (0–100, je Akt):** Sabotage und befreite Gefangene erhöhen ihn. Ab 40 patrouillieren Siegelwachen, ab 75 jagt ein benannter Inquisitor den Spieler mit besserer Beute (Rang Anführer). Danach sinkt der Wert auf 30.

**Enden:** *Zerbrochene Siegel* (mindestens 4 befreit), *Der neue Sechste Stuhl* (mindestens 4 gebunden), *Stille Welt* (mindestens 4 vernichtet), sonst *Das offene Buch*: Die Wahrheit wird bekannt, und die Menschen entscheiden selbst.

## 9. Beute

**Ablauf je getötetem Monster**
1. Dropwurf: normal 38 %, Champion 100 %, Anführer 2 Gegenstände, Boss 6 Gegenstände.
2. Kategorie: 55 % Ausrüstung, 25 % Gold, 13 % Tränke und Rollen, 4 % Glyphen, 3 % Edelsteine.
3. Grundgegenstand nach Monsterstufe wählen. Gegenstandsstufe = Monsterstufe.
4. Qualität in fester Reihenfolge prüfen; der erste Erfolg gilt.

| Qualität | Farbe | Grundchance | Aufbau |
|---|---|---|---|
| Einzigartig | Bernstein | 1/500 | feste Eigenschaften, variable Werte |
| Set | Grün | 1/300 | feste Eigenschaften, Boni ab 2 Teilen |
| Selten | Gelb | 1/50 | 3–6 Affixe |
| Magisch | Blau | 1/6 | 1–2 Affixe |
| Gesockelt | Grau | 1/10 | 1–6 Sockel, keine Affixe |
| Normal | Weiß | Rest | Grundwerte ±10 % |

Multiplikator auf die ersten vier Qualitäten: Champion ×2, Anführer ×3, Boss ×8.

**Magiefund (MF)** mit abnehmendem Ertrag: `effektiv = MF × F / (MF + F)`; F = 250 (einzigartig), 500 (Set), 600 (selten). Magisch zählt voll. Magiefund erhöht nie die Anzahl der Gegenstände und wirkt nicht auf Glyphen.

Kontrollwerte je 1.000 normale Monster:

| MF | Ausrüstung | Einzigartig | Set | Selten |
|---|---|---|---|---|
| 0 % | 209 | 0,42 | 0,70 | 4,2 |
| 100 % | 209 | 0,72 | 1,27 | 7,7 |
| 300 % | 209 | 0,99 | 1,99 | 12,4 |

**Ausrüstungsplätze:** Kopf, Amulett, Rüstung, Handschuhe, Gürtel, Stiefel, 2 Ringe, Haupthand, Nebenhand; zweites Waffenset per Taste.
**Grundstufen:** Alt (ab Stufe 1), Gehärtet (ab 36), Sonnenverbrannt (ab 61), jeweils mit höheren Werten und Voraussetzungen.
**Waffen:** Hammer, Schwert, Axt, Dolch, Speer, Stab, Zepter, Bogen, Bolzenwerfer, Wurfwaffe.

**Affixe:** höchstens 3 Präfixe und 3 Suffixe, keine Gruppe doppelt. Jedes hat Mindeststufe, Gewicht und erlaubte Gegenstandstypen.

| Affix | Bereich niedrig → hoch | Stufen |
|---|---|---|
| Erhöhter Schaden | 10–20 % → 201–300 % | 1–75 |
| Leben | 3–8 → 81–100 | 1–75 |
| Einzelwiderstand | 5–10 % → 31–40 % | 1–60 |
| Alle Widerstände | 3–5 % → 16–20 % | 15–70 |
| Fertigkeiten einer Klasse | +1 → +2 | 25–80 |
| Angriffs-/Zaubertempo | 10 % → 40 % | 5–65 |
| Lebensraub | 2–3 % → 7–8 % | 10–70 |
| Magiefund | 5–10 % → 26–35 % | 5–60 |

Entwirf mindestens 60 Affixstufen, 40 einzigartige Gegenstände und 8 Sets mit eigenen Namen und spielverändernden Effekten.

**Glyphen und Glyphensprüche**
- 24 Glyphen mit eigenen Namen. Gewicht je Rang: `0,75^(Rang−1)`; Monsterstufe mindestens `3 × Rang`.
- Sind alle Ränge freigeschaltet, liefern normale Monster Rang 1 etwa 1:260, Rang 12 etwa 1:6.200, Rang 24 etwa 1:196.500.
- Eine bestimmte Reihenfolge in einem **grauen** Gegenstand mit exakt passender Sockelzahl ergibt einen Glyphenspruch. Entwirf 20 Sprüche.
- Eingesetzte Glyphen sind fest; ein Rezept entfernt sie und zerstört sie dabei.

**Schmelztiegel (Rezepte)**
- 3 gleiche Glyphen → 1 der nächsten Stufe (ab Rang 12 zusätzlich ein Edelstein).
- 3 gleiche Edelsteine → 1 der nächsten Qualität (5 Qualitäten).
- 6 perfekte Edelsteine + seltener Gegenstand → Affixe neu würfeln.
- 3 magische Ringe → 1 magisches Amulett.
- Grauer Gegenstand + Glyphe Rang 8 + perfekter Edelstein → zufällige Sockelzahl.

## 10. Inventar und Wirtschaft

- Raster-Inventar 10×5, Truhe 10×10 mit 4 Reitern. Gegenstände belegen 1×1 bis 2×4 Felder.
- Gürtel: 4 Spalten, je nach Gürtel 1–4 Reihen, Tasten 1–4. Lebenstrank wirkt über 5 s; ein seltener Soforttrank heilt 35 %.
- **Talismane** im Inventar geben passive Boni und kosten dafür Platz.
- Unbekannte seltene und bessere Gegenstände werden per Rolle oder beim Gelehrten identifiziert.
- Haltbarkeit sinkt durch Benutzung; bei 0 ist der Gegenstand wirkungslos, aber reparierbar.
- Gold je Haufen: `m × 3 bis m × 8`. Verkaufserlös 20 % des Wertes, mit Obergrenze je Schwierigkeitsgrad.
- **Glücksspiel:** unbekannte Gegenstände gegen Gold; 89 % magisch, 10 % selten, 0,7 % Set, 0,3 % einzigartig.
- **Begleiter:** einer von vier (Speerträger, Schütze, Heiler, Frostmagier) mit 4 Ausrüstungsplätzen; Wiederbelebung kostet Gold.

## 11. Balancing-Ziele

| Situation | Ziel |
|---|---|
| Normaler Gegner, passende Ausrüstung | 1–2 s |
| Champion / Anführer | 4–6 s / 8–15 s |
| Aktboss | 60–150 s |
| Treffer bis zum Tod bei normalen Gegnern | 8–14 |
| Trefferchance gegen gleiche Stufe | 70–85 % |
| Gebiet komplett säubern | 5–8 min |
| Nützliches Upgrade | alle 20–30 min in Grad 1, alle 2–4 h im Endspiel |
| Abstand stärkster zu schwächster Klasse | höchstens 25 % Räumtempo |

- Schreibe eine **Simulation ohne Grafik**, die je Klasse und Grad 1.000 Kämpfe und 100.000 Drops berechnet und mit diesen Zielen vergleicht.
- Ändere zuerst Datenwerte, dann Formeln. Dokumentiere jede Änderung mit vorher und nachher.
- **Mehrspieler-Regel (falls später ergänzt):** je weiterem Spieler +50 % Monsterleben und XP; die Leerwurf-Chance sinkt je zwei Spieler um ein Viertel.

## 12. Bedienung

**Touch (Standard)**
- Links ein virtueller Stick, der dort erscheint, wo der Daumen aufsetzt. Alternativ: Antippen zum Laufen, in den Optionen wählbar.
- Rechts ein großer Angriffsknopf und 5 Fertigkeitsknöpfe im Bogen. Tippen zielt automatisch auf den nächsten sinnvollen Gegner, Ziehen zielt von Hand, Loslassen löst aus.
- Tränke als 4 Knöpfe über dem Angriffsknopf. Gold wird automatisch aufgesammelt, Beute durch Antippen des Namens.
- Inventar per Ziehen; Antippen zeigt den Vergleich mit der angelegten Ausrüstung.
- Knöpfe mindestens 44×44 Punkt, verschiebbar, für Linkshänder spiegelbar. Sichere Bildschirmränder beachten; Zoom und Scrollen der Seite unterbinden.

**Maus und Tastatur (optional)**
- Linksklick bewegt oder greift an, Rechtsklick nutzt die aktive Fertigkeit, Umschalt hält die Position.
- F1–F8 Schnellwahl, Alt zeigt Beute am Boden, Tab Karte, I Inventar, C Charakter, T Fertigkeiten, W Waffenset.
- Lebenskugel und Manakugel vermeiden; stattdessen zwei senkrechte, rissige Glassäulen links und rechts.
- Beutefilter, einstellbare Schriftgröße, Farben zusätzlich mit Symbolen, abschaltbares Bildwackeln.

## 13. Endspiel

- **Risskarten:** fallen ab Monsterstufe 65; öffnen ein zufälliges Gebiet mit 2–4 Erschwernissen und bis zu +100 % Magiefund. Stufen 1–10.
- **Echos der Gebundenen:** Schlüssel von drei Anführern öffnen eine verstärkte Bossarena mit eigener Beutetabelle.
- **Wandernde Glut:** stündlich wechselndes Gebiet mit Monsterstufe 85 und erhöhter Dichte.

## 14. Architektur und Reihenfolge

Module: `core`, `combat`, `entities`, `ai`, `skills`, `items`, `loot`, `mapgen`, `quests`, `orders`, `binding`, `ui`, `save`, `sim`. Zufall nur über einen seedbaren Generator. Spielstände versioniert.

1. **Prototyp:** eine Karte, Touch-Steuerung, Glockenschmied, 3 Monsterarten, Kampfformeln.
2. **Beute:** Dropsystem, Inventar, Ausrüstung, Affixe, Simulation.
3. **Fortschritt:** XP, Attribute, ein vollständiger Fertigkeitsbaum mit Siegeltafel, Speichern.
4. **Akt 1 komplett:** 8 Gebiete, Siedlung, Aufträge, Mutter Lauge, Schicksalswahl und erster Pakt.
5. **Alle Klassen,** danach Akt 2–5.
6. **Grad 2 und 3,** Glyphen, Schmelztiegel, Endspiel.
7. **Feinschliff:** Balancing, Klang, Leistung, Barrierefreiheit.

**Arbeitsweise:** Beginne nur mit Schritt 1. Liefere vollständigen, lauffähigen Code ohne Platzhalter und Unit-Tests für Kampf und Beute. Nenne nach jedem Schritt, was funktioniert, was fehlt und wie ich es teste. Warte dann auf meine Freigabe. Stelle nur Fragen, die dich wirklich blockieren; sonst triff eine sinnvolle Annahme und nenne sie.

## 15. Optik

### 15.1 Leitbild
**„Schönes Metall über einer offenen Wunde.“** Die Orden haben die Welt mit Siegeln, Nähten, Ketten und Verkleidungen zusammengeflickt. Darunter lebt etwas und leuchtet durch die Risse. Jedes Bild zeigt beides: **Ordnung** (gerade Linien, Metall, Symmetrie) und **Gebundenes** (weiche, wachsende, asymmetrische Formen).

Stimmung: still, feucht, schwer, geheimnisvoll. Grusel entsteht durch Andeutung, nicht durch Blutmengen. Alle Figuren, Symbole, Gebäude und Oberflächen sind Eigenentwürfe.

**Erkennungszeichen:** ein sechsteiliger Ring, dessen sechstes Segment fehlt. Er steckt versteckt in Türen, Münzen, Narben, Fensterrosen und Kartenrändern.

### 15.2 Farben

| Rolle | Farbe | Hex |
|---|---|---|
| Tiefste Schatten | Tintenpetrol | `#0B1518` |
| Grundflächen | Schiefer | `#26343A` |
| Mitteltöne | angelaufenes Kupfer | `#4F6B62` |
| Licht, Schrift | Knochenweiß | `#E3DCC8` |
| Gebundene Macht | Bernstein | `#F0A531` |
| Gefahr | Karmin | `#D1364A` |

- Etwa 70 % dunkle, 25 % mittlere, 5 % leuchtende Flächen.
- Nie reines Schwarz oder reines Weiß.
- Gefahrenzonen sind karminrot **und** schraffiert, damit sie auch ohne Farbsehen erkennbar sind.

### 15.3 Kamera, Licht und Material
- Feste isometrische Ansicht 2:1, Bodenkachel 128×64 Pixel, Spielfigur etwa 110 Pixel hoch.
- Figuren und Gebäude wirken wie kleine, von Hand bemalte Modelle: sichtbare Pinselkanten, abgeriebene Ecken, feine Körnung.
- Der Spieler trägt einen warmen Lichtkreis von etwa 6 Kacheln. Die Umgebung ist kühl, aber nie unlesbar.
- Hauptlicht von links oben. Siegel, Feuer und Zauber werfen eigenes, farbiges Licht.
- Wände vor der Figur werden durchsichtig. Bodennebel bleibt unter Kniehöhe.
- Gegner heben sich durch eine dünne, helle Kante vom Boden ab.

### 15.4 Die sechs Klassen
Jede Klasse muss als schwarzer Umriss erkennbar sein.

| Klasse | Umriss | Aussehen | Besonderes Detail |
|---|---|---|---|
| Glockenschmied | breit, schwer, nach vorn gebeugt | Lederschürze, Bronzeplatten, rußige Arme | trägt eine gesprungene Glocke auf dem Rücken, die bei Treffern schwingt |
| Gezeitenruferin | hoch, fließend | nasser Mantel mit Salzrändern, Kupferschmuck | der Saum bewegt sich wie Wasser, auch bei Windstille |
| Dornenjäger | schmal, geduckt | Rindenpanzer, Kapuze aus Blättern, Bolzenwerfer am Arm | aus der Schulter wächst eine Ranke, die auf Gefahr zeigt |
| Schwarmhirte | rundlicher Mantel, Hirtenstab | Wabenstoff, Schleier, viele kleine Käfige | Insekten formen kurz ein zweites Gesicht |
| Spiegeltänzerin | schlank, spitze Winkel | geschwärzter Anzug mit Glassplittern, zwei Klingen | das Spiegelbild bewegt sich leicht verspätet |
| Sternenleser | hohe Krone aus Messringen | dunkler Umhang mit gestochener Sternkarte | kleine Steine schweben und ordnen sich beim Zaubern |

Biete je Klasse zwei Körpertypen, 5 Hauttöne und 6 Mantelfarben an. Rüstung ist praktisch und vollständig. Ausrüstung verändert Kopf, Rumpf, Waffe und Nebenhand sichtbar.

### 15.5 Die Orden

| Orden | Farben | Kleidung und Zeichen | Unheimliches Merkmal |
|---|---|---|---|
| Salzkonvent | Grauweiß, Rost | Leinenroben, Waagen, Salzsäcke | Salzkristalle wachsen aus den Augenwinkeln |
| Bund der Lamelle | Ocker, blasses Rosa | Arztkittel, gefächerte Kragen | lächeln alle im selben Moment |
| Stilles Kollegium | Tintenblau, Pergament | Richterroben, Siegelbänder | zugenähte Münder, sprechen über Schrifttafeln |
| Kettengilde | Eisen, Rostrot | Gurte, Haken, schwere Handschuhe | Ketten verschwinden senkrecht im Himmel |
| Lichtwacht | Elfenbein, mattes Gold | Strahlenkragen, verspiegelte Masken | werfen keinen Schatten |
| Mystic Order | Tintenpetrol, Bernstein | schlichte Mäntel, unvollständiger Ring | Gesichter bleiben immer im Dunkeln |

### 15.6 Die fünf Akte

| Akt | Hauptfarben | Umgebung | Licht und Bewegung |
|---|---|---|---|
| 1 Salzmarsch | Graugrün, Weiß | Pfahlhäuser, Salzkrusten, Wracks, Reusen | flaches Morgenlicht, treibender Dunst, Pfützen spiegeln |
| 2 Sporenwald | Ocker, Violettgrau | haushohe Pilze, Köhlerhütten, Fäden zwischen Bäumen | Sporen schweben, Lamellen atmen langsam |
| 3 Archivstadt | Tintenblau, Pergament | überflutete Gassen, schiefe Regaltürme | Laternen unter Wasser, Buchstaben lösen sich von Wänden |
| 4 Kettenhimmel | Eisengrau, Sturmgelb | Inseln an riesigen Ketten, Schmieden, Felder am Abgrund | Wolken ziehen unter der Karte, alles schwankt leicht |
| 5 Begrabene Sonne | Glasschwarz, Bernstein | Glaskruste, Lichtadern, Hallen aus Zungenformen | Licht kommt von unten, Schatten zeigen nach oben |

Nach der Schicksalswahl verändert sich das Gebiet sichtbar: **befreit** wächst neues Leben, **gebunden** erscheinen eigene Siegel des Spielers, **vernichtet** verblassen die Farben.

### 15.7 Die großen Wesen
- **Mutter Lauge:** eine riesige, gebeugte Gestalt aus Sole und Salzplatten. Unter der Kruste bewegt sich langsam ein Meer. Ihre Fesseln sind Fässer, Rohre und Anker.
- **Der Vielhut:** ein wandernder Hügel aus Pilzhüten. Statt eines Gesichts öffnen sich Lamellen, in denen Träume als kleine Szenen leuchten. Er ist mit silbernen Nähten verschlossen.
- **Ohnemund:** ein langer, blasser Körper aus gefalteten Seiten. Wo der Mund sein sollte, ist eine leere Stelle. Schrift läuft über die Haut und wird gelöscht.
- **Die Nabe:** ein lebendes Rad aus Knochen und Eisen, dessen Speichen Arme sind. Alle Ketten des Himmels enden in ihm.
- **Ysmaar:** eine zusammengesunkene Sonne mit dunkler Schale. Durch Risse sieht man keine Flammen, sondern langsam sprechende Lippen aus Licht.

In jeder Kampfphase brechen sichtbar Fesseln ab. Das Wesen wirkt danach freier und schöner, nicht nur wütender.

### 15.8 Monster
- Entstanden aus Leid: vertraute Körper, an einer Stelle falsch. Ein Fischer mit Netz statt Händen, ein Hirsch mit Lamellen, ein Schreiber, dessen Arme zu Federn werden.
- **Schwärmer** klein und spitz, **Brecher** breit und eckig, **Schützen** hoch und dünn, **Rufer** mit Aufbau über dem Kopf, **Lauerer** flach am Boden.
- Champions tragen einen leuchtenden Siegelriss, Anführer zusätzlich ein schwebendes Bruchstück des sechsteiligen Rings.
- Beim Tod zerfallen sie in das Material ihres Akts: Salz, Sporen, Papier, Kettenglieder oder Glas.

### 15.9 Effekte

| Schaden | Form | Eindruck |
|---|---|---|
| Physisch | kurze, helle Kratzer, Staub | hart und trocken |
| Feuer | zähe Glut, Funken, Hitzeflimmern | langsam und schwer |
| Kälte | wachsende Kristallnadeln, Reif am Boden | leise und scharf |
| Blitz | gezackte Linien, zwei helle Einzelbilder | plötzlich |
| Gift | aufquellende Blasen, kriechender Nebel | schleichend |
| Arkan | Ringe und Schriftzeichen, die sich falsch herum drehen | unwirklich |

Effekte des Spielers decken nie mehr als 40 % des Bildes. Gegnerische Angriffe liegen immer obenauf. Blitze und Bildwackeln sind abschaltbar; nie mehr als 3 Lichtblitze je Sekunde.

### 15.10 Oberfläche
- Rahmen aus angelaufenem Kupfer und Schiefer, mit genieteten Ecken und einem einzigen Bernsteinriss. Die Spielfläche bleibt frei, alles Dauerhafte liegt am Rand.
- **Leben und Mana:** zwei senkrechte, rissige Glassäulen. Leben ist dunkelrote, träge Flüssigkeit, Mana blaugrüner Rauch. Unter 25 % Leben breiten sich die Risse zum Bildrand aus.
- **Knöpfe:** runde Metallsiegel mit geprägtem Motiv; die Abklingzeit läuft als Schatten im Kreis.
- **Schrift:** Überschriften in einer kantigen Serifenschrift mit freier Lizenz, Fließtext in einer gut lesbaren Serifenlosen, mindestens 16 Punkt.
- **Karte:** wirkt wie eine Tuschezeichnung, die sich beim Erkunden selbst zeichnet.
- **Inventar:** ein aufgeklappter Reisekoffer mit Filzfächern.
- **Beute am Boden:** kleines Modell, Namensschild in Qualitätsfarbe plus Symbol. Seltene Funde haben einen dünnen, einzigartige einen hohen Lichtriss.

### 15.11 Wichtige Bilder
1. **Titelbild:** sechs leere Stühle im Kreis, der sechste ist noch warm beleuchtet. Darunter bewegt sich etwas Großes unter dem Boden.
2. **Klassenwahl:** sechs Gestalten um einen Riss. Die gewählte Figur tritt vor, ihr Schatten zeigt ihr persönliches Geheimnis.
3. **Akt-Übergang:** Eine Wachstafel mit dem Siegel des Ordens bricht, dahinter erscheint der neue Ort.
4. **Schicksalswahl:** Alles steht still, nur das Wesen atmet. Drei Gesten statt drei Knöpfen: Hand öffnen, Faust schließen, Klinge heben.

### 15.12 Animation und Technik
- 8 Richtungen; Stehen 8, Laufen 12, Angriff 12–16, Treffer 4, Tod 16 Bilder. Wiedergabe mit 25 Bildern je Sekunde.
- Gewicht vor Tempo: kurzes Ausholen, klarer Treffer, 2 Bilder Stillstand bei schweren Schlägen. Eingaben reagieren trotzdem sofort.
- Texturatlanten bis 2048×2048, nur der aktuelle Akt im Speicher, höchstens 300 gleichzeitige Partikel.
- **Platzhalter zuerst:** Im Prototyp genügen einfache Formen in den richtigen Farben, Größen und Umrissen. Endgrafik folgt erst, wenn sich das Spiel gut anfühlt.

### 15.13 Vorlage für Bildgeneratoren
> Eigenständiges Dark-Fantasy-Konzeptbild, isometrische Ansicht 2:1, [MOTIV], wirkt wie ein handbemaltes Miniaturmodell mit sichtbaren Pinselkanten, Schiefer und angelaufenes Kupfer, kühles Petrol, einzelne bernsteinfarbene Lichtrisse, warmer kleiner Lichtkreis, Bodennebel, klare Silhouette, feine Körnung, keine Schrift, kein Logo

Nenne in Bildaufträgen keine bestehenden Spiele, Marken oder Künstler.

### 15.14 Abnahme
- Jede Klasse und jeder Monstertyp ist als schwarzer Umriss bei 50 % Größe erkennbar.
- In einem Standbild mit 30 Gegnern findet man die Spielfigur in unter einer Sekunde.
- Jeder Akt ist an einem kleinen Bildausschnitt ohne Text zu erkennen.
- Nichts erinnert konkret an Figuren, Symbole oder Bildschirme eines bestehenden Spiels.
