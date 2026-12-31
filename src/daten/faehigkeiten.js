// Alle Fähigkeiten nach Namen, dazu die des Ritters und der Trank. Die Bäume der Klassen stehen in daten/koennen/.
//
// Eine Fähigkeit im Baum: Ihre Reihe ist ihre Stelle in der Liste, sie öffnet sich ab BAUMSTUFEN (daten/klassen/verzeichnis.js).
//   id, name, text, spalte (0 links, 1 Mitte, 2 rechts)
//   braucht: [id]             ohne je einen Punkt darin bleibt sie zu
//   hilfe: { id: prozent }    jeder Punkt in jener Fähigkeit stärkt diese um so viel
//   art: 'passiv' (wirkt immer) oder 'aura' (eine zur Zeit), sonst wird sie ausgelöst
//   mana, abklingzeit (ms), reichweite (Felder), schlag: true (der Held holt erst aus, siehe spiel/schlag.js)
//   macht: ['waffe' oder 'zauber', anteil]   Schaden auf Rang 1; er steigt je Rang von selbst (spiel/koennen.js)
//   zahlen: (rang) => ({})    was sonst mit dem Rang wächst, Namen dafür in daten/boni.js
//   bonus oder segen: (rang) => ({})   Boni aus daten/boni.js, dauerhaft oder zeitweilig durch k.segne
//   wirke(k), puls(k) jede Sekunde einer Aura, beiTod(k, m) wenn ein Gegner fällt
// k ist der Anschluss aus spiel/anschluss.js. Zeichen: ui/zeichen/, Zonenbilder: grafik/zonen.js.
import { klassen } from './klassen/verzeichnis.js';

export const RITTER_LEISTE = ['hieb', 'feuer', 'frost'];

const RITTER = [
  {
    id: 'hieb',
    name: 'Hieb',
    text: 'Trifft alle Gegner direkt um dich.',
    mana: 0,
    abklingzeit: 600,
    schlag: true,
    wirke: (k) => k.naheGegner(1.8).forEach((m) => k.schaden(m, k.waffe() * 1.33)),
  },
  {
    id: 'feuer',
    name: 'Feuerring',
    text: 'Flammen ringsum.',
    mana: 20,
    abklingzeit: 2500,
    wirke: (k) => {
      k.effekt('feuer');
      k.naheGegner(3.2).forEach((m) => k.schaden(m, k.wuerfle(14, 20) + k.werte.ene * 0.6));
    },
  },
  {
    id: 'frost',
    name: 'Frostnova',
    text: 'Kälte, die alle Gegner ringsum bremst.',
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
];

const TRANK = {
  id: 'trank',
  name: 'Heiltrank',
  text: 'Trinkt einen Heiltrank.',
  mana: 0,
  abklingzeit: 1500,
  wirke: (k) => k.trank(),
};

const imBaum = klassen.flatMap((k) => k.baeume.flatMap((b) => b.faehigkeiten));

export const FAEHIGKEITEN = Object.fromEntries([...RITTER, TRANK, ...imBaum].map((f) => [f.id, f]));
