// Fähigkeiten als Bausteine mit gleichem Anschluss: { mana, abklingzeit, reichweite?, schlag?, wirke(k) }.
// schlag: true heißt, der Held holt aus und wirke folgt erst in der Mitte des Schlags (spiel/schlag.js).
// Neue Fähigkeit: hier oder in der leiste ihrer Klasse (daten/klassen/) eintragen, Symbol in ui/symbole.js oder ui/klassensymbole.js.
// k liefert den Anschluss aus spiel/kampf.js:
//   ziel, naheGegner(radius), naechste(anzahl, radius), umZiel(radius)        wen es trifft
//   waffe(), zauber(anteil), wuerfle, werte                                   wie stark
//   schaden(m, menge), schiesse(m, art, menge, danach), vergifte, kuehle, halte, verfluche
//   effekt(art, ort), weiche(weite), staerke(s), schuetze(s), trank()
import { klassen } from './klassen/verzeichnis.js';

export const RITTER_LEISTE = [
  { id: 'hieb', name: 'Hieb', text: 'Trifft alle Gegner direkt um dich.', mana: 0 },
  { id: 'feuer', name: 'Feuerring', text: 'Flammen ringsum.', mana: 20 },
  { id: 'frost', name: 'Frostnova', text: 'Kälte, die alle Gegner ringsum bremst.', mana: 15 },
];

export const FAEHIGKEITEN = {
  hieb: {
    mana: 0,
    abklingzeit: 450,
    schlag: true,
    wirke: (k) => {
      k.naheGegner(1.8).forEach((m) => k.schaden(m, k.waffe()));
    },
  },
  feuer: {
    mana: 20,
    abklingzeit: 2500,
    wirke: (k) => {
      k.effekt('feuer');
      k.naheGegner(3.2).forEach((m) => k.schaden(m, k.wuerfle(14, 20) + k.werte.ene * 0.6));
    },
  },
  frost: {
    mana: 15,
    abklingzeit: 3500,
    wirke: (k) => {
      k.effekt('frost');
      k.naheGegner(3.2).forEach((m) => {
        k.kuehle(m, 3);
        k.schaden(m, k.wuerfle(5, 9) + k.werte.ene * 0.3);
      });
    },
  },
  trank: { mana: 0, abklingzeit: 1500, wirke: (k) => k.trank() },
  ...Object.fromEntries(klassen.flatMap((k) => k.leiste).map((f) => [f.id, f])),
};
