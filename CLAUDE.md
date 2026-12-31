# Regeln für dieses Projekt

Lies zuerst `KARTE.md`. Gebaut wird nach `docs/KONZEPT.md`, Schritt für Schritt mit Freigabe.

1. **Eine Aufgabe je Datei.** Höchstens 300 Zeilen, Funktionen möglichst unter 60.
2. **Eine Quelle je Rechnung.** Jede Formel steht an genau einer Stelle in den Regelschichten, jeder Wert in `data/`.
3. **Anzeige rechnet nicht.** `grafik/` liest nur; `ui/` ändert den Stand nur über Funktionen der Regelschichten.
4. **Schichten einhalten.** Siehe Tabelle in `KARTE.md`.
5. **Erweitern über gleiche Anschlüsse.** Neue Inhalte werden eingetragen, nicht dazwischengebaut.
6. **Kopfkommentar** in jeder Datei: ein Satz, wofür sie da ist.
7. **Vor jedem Commit** `npm test` laufen lassen (Tests und Aufbauprüfung).
8. Neue Regel bekommt einen Test in `tests/`. Zufall nur über `core/zufall.ts`.
9. Wird eine Datei zu groß, an einer sinnvollen Stelle teilen und `KARTE.md` nachziehen.

Sprache im Code und in der Doku: Deutsch.
