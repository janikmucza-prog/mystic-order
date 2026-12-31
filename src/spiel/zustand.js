// Der gesamte veränderliche Spielstand. Es gibt ihn genau einmal.
import { volleLeben } from './elite.js';

// elite: { zug, name } oder nichts, siehe daten/elite.js
export const neuerGegner = ([x, y, art, elite = null], kraft = 1) => ({
  x,
  y,
  art,
  kraft, // vervielfacht Leben, Schaden und Erfahrung, siehe staerkeVon in werte.js
  elite,
  rudel: 0, // Nummer der Gruppe, 0: allein
  eile: 1, // kleiner Unterschied im Tempo, damit ein Rudel nicht im Gleichschritt läuft
  hp: volleLeben(art, elite, kraft),
  max: volleLeben(art, elite, kraft),
  hit: 0,
  zuckt: 0, // Sekunden, die er nach einem Treffer stillsteht
  ruck: null, // { t, weg, kraft }: wohin und wie stark ihn der letzte Treffer gerissen hat
  taumelt: 0, // Sekunden, die ein harter Treffer noch nachwirkt, siehe treffer.js
  standfest: 0, // Sekunden, in denen er nicht noch einmal taumelt
  ruhe: 0, // Sekunden bis zum nächsten Nahkampfschlag
  cold: 0, // Sekunden gebremst
  fest: 0, // Sekunden Stillstand
  fluch: 0, // Sekunden erhöhter Schaden
  schwach: 0, // Sekunden, in denen er weniger Schaden macht
  gift: null, // { jeSekunde, rest, takt }
  atk: 0, // Sekunden, die der Angriff noch zu sehen ist
  takt: 1, // Sekunden bis zur nächsten besonderen Tat (siehe verhalten/)
  wach: false, // wurde getroffen und verfolgt den Helden weiter
});

export const zustand = {
  klasse: null, // null: der Ritter
  name: 'Held',
  hardcore: false,
  held: { x: 0, y: 0, atk: 0, langsam: 0, fest: 0, hit: 0, standfest: 0 },
  gegner: [],
  gefallene: [], // { x, y, art, t, her, weg, wucht }: besiegte Gegner und wohin der letzte Hieb sie wirft, siehe treffer.js
  beute: [],
  schaetze: [], // { x, y, guete, offen }, siehe schatz.js
  saat: 1, // entscheidet, wie die gebauten Höhlen in diesem Spiel aussehen
  geschosse: [],
  effekte: [], // { k, x, y, t: 0 bis 1, lang: so viel mal länger, an: wem der Effekt folgt }
  texte: [],
  umwelt: {}, // Stand der Gefahren des Ortes, siehe spiel/umwelt/
  pfad: [],
  ziel: null, // angegriffener Gegner
  visier: null, // mit gezogenem Finger gezielter Gegner, gilt für die nächste Fähigkeit
  wunsch: null, // angetippte Beute
  besuch: null, // angesprochene Person, { x, y, id }
  vorgemerkt: null, // Fähigkeit, die nach dem laufenden Schlag folgt
  marke: null, // Ziel-Ring am Boden
  pause: false,
  halt: 0, // Sekunden, die alles stillsteht, weil ein Hieb eingeschlagen ist, siehe wucht.js
  zeitlupe: 0, // Sekunden, die nach einem großen Sieg noch langsam laufen
  beben: null, // { t, staerke, weg }, Erschütterung des Bildes
  stufe: 1,
  erfahrung: 0,
  punkte: 0,
  gold: 0,
  attribute: { str: 20, dex: 20, vit: 20, ene: 15 },
  grund: { leben: 100, mana: 65, vit: 20, ene: 15 }, // Leben und Mana bei diesen Startattributen
  rang: {}, // Fähigkeit -> Punkte darin, siehe spiel/koennen.js
  koennenpunkte: 0, // noch zu verteilen
  belegung: [], // Fähigkeiten auf der Leiste, leere Plätze null
  aura: null, // die eine laufende Aura
  segen: {}, // Fähigkeit -> { rest, bonus, farbe }, zeitweilige Boni
  bezwungen: new Set(), // Elite- und Endgegner, die ihren Punkt schon gebracht haben
  zonen: [], // siehe spiel/zonen.js
  spaeter: [], // { rest, tu }
  diener: [], // siehe spiel/diener.js
  gebunden: [], // { art, name, grad, elite, groll 0 bis 100, ruhe, pause, draussen }, siehe spiel/gefaess.js
  begleiter: 0, // welches der gebundenen Wesen der Knopf ruft
  befreit: new Set(), // Arten, die schon einmal freigelassen wurden
  bann: null, // { m, t, dauer }, solange die Kette an einem Gegner zieht
  traenke: {}, // noch wirkende Tränke, siehe spiel/trank.js
  angelegt: {},
  beutel: [],
  truhe: [],
  leichen: [], // { level, x, y, angelegt }, siehe spiel/tod.js
  tot: null, // { ort, verloren, heim }, solange der Held gefallen ist
  einstieg: null, // { gelernt, anfang }, nur bei neuen Figuren, siehe spiel/einstieg.js
  uebergang: null, // laufende Reise durch Tor oder Wegstein, siehe spiel/uebergang.js
  wegsteine: new Set(), // wache Wegsteine als 'flut-level', siehe spiel/wegstein.js
  flut: 0, // Schwierigkeitsgrad, Platz in daten/fluten.js
  flutFrei: 0, // höchster freigeschalteter
  portal: null, // offenes Rückkehrportal, siehe spiel/portal.js
  entdeckt: new Set(), // betretene Level
  erkundet: {}, // Level -> gesehene Felder, siehe spiel/erkundung.js
  leben: 0,
  mana: 0,
};

export const sage = (s, t = 1.4) => zustand.texte.push({ x: zustand.held.x, y: zustand.held.y, s, t });
