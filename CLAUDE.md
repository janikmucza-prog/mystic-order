# Regeln für dieses Projekt

Lies zuerst `KARTE.md`.

1. **Eine Aufgabe je Datei.** Höchstens 300 Zeilen, Funktionen möglichst unter 60.
2. **Eine Quelle je Rechnung.** Jede Formel steht an genau einer Stelle in `spiel/`.
3. **Anzeige rechnet nicht.** `grafik/` und `ui/` lesen den Stand und ändern ihn nur über `spiel/`.
4. **Schichten einhalten.** Siehe Tabelle in `KARTE.md`.
5. **Erweitern über gleiche Anschlüsse.** Neue Inhalte werden eingetragen, nicht dazwischengebaut.
6. **Kopfkommentar** in jeder Datei: ein Satz, wofür sie da ist.
7. **Vor jedem Commit** `npm test` laufen lassen (Tests und Aufbauprüfung).
8. Neue Regel in `spiel/` bekommt einen Test in `tests/`.
9. Wird eine Datei zu groß, an einer sinnvollen Stelle teilen und `KARTE.md` nachziehen.
10. **Ein Zweig je Schritt**, benannt nach seinem Inhalt (etwa `gegnergruppen`), immer frisch von `main`.
    Nichts Fremdes in einen vorhandenen Zweig legen.

Sprache im Code und in der Doku: Deutsch.
