# mystic-order

Düsteres Action-Rollenspiel in schräger Draufsicht, gebaut fürs iPad (Querformat, Fingersteuerung).
Grundlage ist [docs/KONZEPT.md](docs/KONZEPT.md).

## Starten

```
npm install
npm start          # Entwicklung
npm run build      # fertiges Spiel in dist/
npm test           # Typen, Regeln, Aufbau
```

## Steuerung

- Boden antippen: hinlaufen. Finger halten: der Held folgt.
- Gegner antippen: angreifen. Halten: nach dem Sieg den nächsten nehmen.
- Namen der Beute antippen: aufheben. Gold wird von selbst gesammelt.
- Großer Knopf: nächsten Gegner angreifen.
- Fertigkeit antippen: zielt selbst. Vom Knopf wegziehen: selbst zielen, loslassen löst aus,
  zurück auf den Knopf bricht ab.

## Stand: Schritt 1

Vorhanden: ein Gebiet (Brackwiesen), Glockenschmied, drei Gegnerarten, Kampfformeln, Beute,
Tasche, Stufen und Attribute, Übersichtskarte, Tests.

Es fehlen: Speichern, Offline-Betrieb, weitere Klassen, Fertigkeitsbäume, Leiche und Bergung,
Anführer und Champions, Gürtel und Raster-Inventar, Ausdauer, Stadt und Händler, Ton.
