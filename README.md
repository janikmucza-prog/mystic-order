# mystic-order

Action-Rollenspiel im Browser mit schräger Draufsicht, gedacht fürs iPad.
Spieltitel: **Mystic Order**.

## Starten

```
npm start
```

Dann `http://localhost:8000/klassenwahl.html` öffnen: Das ist das Startmenü. Dort stehen deine Figuren in der Halle: Antippen wählt eine aus, oder du erweckst eine neue. Ein Doppelklick auf `index.html` reicht
nicht, weil das Spiel aus Modulen besteht.

`http://localhost:8000` startet direkt ins Spiel, ohne Figur und ohne Speichern.

## Entwickeln

`npm test` prüft die Spielregeln und den Aufbau (Schichten, Dateilänge).
Was wo liegt, steht in [KARTE.md](KARTE.md), die Regeln in [CLAUDE.md](CLAUDE.md).

## Stand

- Sechs Klassen mit je drei Fähigkeitenbäumen zu sechs Fähigkeiten: Voraussetzungen, Stufen, gegenseitige Stärkung,
  dauerhafte Boni, Auren, Diener und Zonen am Boden. Ein Punkt je Stufe und je zum ersten Mal besiegtem Elite-Gegner oder
  Endgegner; neu verteilen kostet Gold in Pfahlheim
- Leiste mit fünf frei belegbaren Plätzen, dazu Tränke, die Leben und Mana über vier Sekunden auffüllen
- Antippen zum Laufen und Angreifen, Finger liegen lassen und ziehen zum Lenken
- Siedlung Pfahlheim: Heilerin, Schmied, Truhe und Fährmann, dazu Rückkehrportale
- Angelegtes ist am Helden zu sehen: jede Waffe, jeder Schild, Helm, jede Rüstung, Handschuhe und Stiefel, einzigartige
  Stücke mit eigenem Aussehen. Jede Klasse hat drei eigene Kleider: ihr Gewand, mit Kettenhemd und mit Plattenpanzer.
  Sie hält und schwingt jede Waffenart anders, mit Schild nur mit einer Hand
- Sterben: Ausrüstung bleibt beim Leichnam, 10 % Gold gehen verloren; in Hardcore endgültig.
  Wer vor dem Bergen noch einmal fällt, findet den alten Leichnam in Pfahlheim
- Speichern von selbst, je Figur und nur im jeweiligen Browser
- Held und Gegner in acht echten Richtungen: Sie schauen dahin, wohin sie laufen, Waffe und Schild bleiben in ihrer Hand.
  Stehen, Laufen, Zuschlagen, Zucken und Stürzen sind eigene Einzelbilder
- Kampf mit Gewicht: Ausholen aus dem Oberkörper, kurzer Stillstand und leichtes Beben beim Einschlag, jeder Treffer reißt
  den Gegner zurück, harte lassen ihn taumeln, der letzte wirft ihn zu Boden, mit Blut, Knochensplittern oder Salz
- Erzeugte Geräusche für Kampf, Gegner, Schritte, Zauber und Beute, dazu ein leiser Hintergrund je Ort (Tropfen,
  fernes Stöhnen, Wind, Wasser an den Pfählen), alles abschaltbar im Menü
- Zwölf Kampforte mit Übergängen, jeder mit eigenem Gelände, Licht und meist einer eigenen Gefahr:
  Brackwiesen, Höhle des Ungebundenen (zwei Ebenen), Aschegruft, Krustenpfad (brechende Stege), Ertrunkener Hof (Flut), Salzstollen, Reusenwald (Fallen),
  Wrackfeld (Gewitter), Leuchtturmkeller (kreisender Strahl), Kammer der Lauge, Im Leib der Lauge (Dorne im Herztakt)
- Höhlen betritt man durch ein dunkles Maul im Fels, tiefer geht es durch Löcher mit grob gehauenen Stufen; Grüfte haben einen gemauerten Bogen.
  Der Held geht hinein, der Name erscheint erst beim Draufzeigen, drinnen führt helles Tageslicht wieder hinaus
- Höhle und Aschegruft werden bei jedem Spiel neu aus Teilstücken gebaut: erdige Höhlen mit engen Gängen, die Gruft aus gemauerten Kammern, dazu Sackgassen
  mit Schatztruhen. Ihre aufgedeckte Karte wird darum nicht gespeichert
- Licht aus Feuerschalen, Wandfackeln, Kerzen, Laternen, Leuchtpilzen, Glutrissen und kalten Deckenrissen,
  dazu Staub, Funken, Ascheflocken, Dunst und Glühwürmchen
- Sechzehn Gegner mit neun Verhaltensweisen, darunter die Endgegner Mutter Lauge und das Herz der Lauge
- Bannen, die eigene Mechanik des Spiels: Geschwächte Gegner (auch Elite-Gegner) zieht man mit einer Kette aus Licht in
  das Gefäß seiner Klasse, etwa die Glocke des Glockenschmieds. Drei Wesen haben Platz, jedes gibt einen Bonus, eines
  kämpft als Begleiter mit und hat eine eigene Tat. Dienst macht Groll: Er stärkt das Wesen, bis es sich losreißt und
  gegen den Helden wendet. Wer es freilässt, behält für immer einen Teil seiner Gabe
- Kleine Gegner kommen in Rudeln von 5 bis 8 und umringen den Helden; je Kampfort ein Elite-Gegner mit Namen,
  besonderer Eigenschaft und guter Beute
- Steuerung für den Finger: antippen, liegen lassen, Fähigkeiten durch Ziehen auf ein Ziel richten, Pausentaste, auf
  Wunsch ein Steuerkreuz am Daumen. Ein Leistungstest in der Pause misst, wie flüssig das Gerät läuft
- Übersichtskarte über dem Spielbild, die sich beim Laufen aufdeckt und je Ort gemerkt wird
- Beute in vier Stufen: normal, magisch, selten und einzigartig, mit 20 zufälligen Eigenschaften und 16 einzigartigen
  Stücken. Jede Stufe klingt anders, wenn sie fällt, Seltenes leuchtet als Lichtsäule
- Beute am Boden mit Namen auf Knopfdruck. Gold und Tränke fliegen dem Helden zu, Gewöhnliches bleibt liegen, bis man es
  antippt
- Wegsteine in sieben Gebieten: Einmal betreten, erwachen sie, danach reist man über die Weltkarte von Stein zu Stein.
  Tore reißen sichtbar auf und verschlingen den Helden, statt ihn sofort zu versetzen
- Einstieg ohne Texttafeln: Eine Hand zeigt neuen Figuren im richtigen Augenblick, wohin sie tippen, vom ersten Schritt
  über Kampf, Trank und Fund bis zum Bannen. Der erste Gegner lässt immer ein magisches Stück fallen, das passt
- Drei Fluten als Schwierigkeitsgrade: Ebbe, Flut, Sturmflut. Der Sieg über das Herz der Lauge öffnet die nächste,
  mit stärkeren Gegnern, besserer Beute und neuen Fähigkeitspunkten
- Reiseliste in der Pause, um jeden Ort direkt anzusehen (nur für den Entwurf)
- Gegner lassen Gold und Gegenstände fallen, jedes Stück hat sein eigenes gemaltes Bild
- Menü für Charakter und Beutel: verschieden große Stücke im Raster, grüne Pfeile an allem, was besser ist, und beim
  Antippen der genaue Vergleich mit dem Angelegten
- Erfahrung, Stufen, Attributpunkte. Beim Aufstieg fällt goldenes Licht auf den Helden, nach dem Sieg über einen
  Elite-Gegner läuft die Zeit kurz langsamer

## Offen

Als Nächstes, in dieser Reihenfolge:

1. Gürtel für Tränke
2. Große offene Marsch mit Wegsteinen

Außerdem:

- Fähigkeiten im echten Spiel abstimmen; gemessen wurde bisher nur mit einem einfachen Rechenspieler
- Lauftempo am iPad beurteilen (jetzt 3,4 Felder je Sekunde, zur Wahl stehen 4 bis 4,5)
- Klang und Lautstärke der Geräusche am iPad beurteilen
