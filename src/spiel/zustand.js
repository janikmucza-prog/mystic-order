// Der gesamte veränderliche Spielstand. Es gibt ihn genau einmal.
import { START, GEGNER_START } from '../daten/karte.js';
import { GEGNER } from '../daten/gegner.js';

export const neuerGegner = ([x, y, art]) => ({
  x,
  y,
  art,
  hp: GEGNER[art].leben,
  max: GEGNER[art].leben,
  hit: 0,
  cold: 0,
});

export const zustand = {
  held: { ...START, atk: 0 },
  gegner: GEGNER_START.map(neuerGegner),
  beute: [],
  effekte: [],
  texte: [],
  pfad: [],
  ziel: null, // angegriffener Gegner
  wunsch: null, // angetippte Beute
  marke: null, // Ziel-Ring am Boden
  pause: false,
  stufe: 1,
  erfahrung: 0,
  punkte: 0,
  gold: 0,
  attribute: { str: 20, dex: 20, vit: 20, ene: 15 },
  angelegt: {},
  beutel: [],
  leben: 0,
  mana: 0,
};

export const sage = (s, t = 1.4) => zustand.texte.push({ x: zustand.held.x, y: zustand.held.y, s, t });
