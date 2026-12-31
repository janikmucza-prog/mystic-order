// Level betreten und verlassen. Jedes Level merkt sich seine Gegner und seine Beute.
import { zustand } from './zustand.js';
import { karte, ladeKarte } from './karte.js';
import { stelleAuf } from './aufstellung.js';
import { lege } from './beute.js';
import { staerkeVon } from './werte.js';
import { beginneUmwelt } from './umwelt.js';
import { erzeuge } from './gegenstand.js';
import { portalAusgaenge } from './portal.js';
import { stelleSchaetze } from './schatz.js';
import { versammle } from './diener.js';
import { raeumeLager } from './handel.js';
import { brichAb } from './schlag.js';
import { davor, gegenstueck, istEingang } from './eingang.js';
import { FLUTEN } from '../daten/fluten.js';
import { melde } from '../kern/ereignisse.js';

const besucht = new Map(); // Level -> { gegner, beute, schaetze }

// Alles wieder wie beim ersten Mal
export function vergissLevel() {
  besucht.clear();
  karte.id = null;
}

// Ohne ort steht der Held vor der Öffnung, durch die er gekommen ist, sonst am Start
export function betrete(id, ort) {
  const von = karte.id;
  if (karte.id) besucht.set(karte.id, { gegner: zustand.gegner, beute: zustand.beute, schaetze: zustand.schaetze });
  ladeKarte(id, zustand.saat, FLUTEN[zustand.flut].aufschlag);
  zustand.entdeckt.add(id);
  if (!karte.sicher) raeumeLager();
  const alt = besucht.get(id);
  // Ein leergeräumtes Level ist bei der Rückkehr wieder bevölkert
  zustand.gegner = alt?.gegner.length ? alt.gegner : stelleAuf(karte, staerkeVon(karte.grad));
  zustand.beute = alt?.beute ?? [];
  if (!alt) for (const [x, y, art, q] of karte.beute) lege(x, y, erzeuge(art, q, karte.grad));
  zustand.schaetze = alt?.schaetze ?? stelleSchaetze(karte);
  const tuer = gegenstueck(karte.ausgaenge, von);
  const [x, y] = ort ?? (tuer ? davor(tuer) : karte.start);
  Object.assign(brichAb(zustand.held), { x, y, fest: 0, langsam: 0 });
  versammle();
  beginneUmwelt();
  Object.assign(zustand, {
    pfad: [],
    ziel: null,
    wunsch: null,
    besuch: null,
    marke: null,
    geschosse: [],
    gefallene: [],
    vorgemerkt: null,
    bann: null,
    effekte: [],
    zonen: [],
    spaeter: [],
    texte: [],
  });
  melde('level');
}

// Manche Ausgänge öffnen sich erst, wenn ein bestimmter Gegner besiegt ist
export const offeneAusgaenge = () => [
  ...karte.ausgaenge.filter((a) => !zustand.gegner.some((m) => m.art === a.nachSieg)),
  ...portalAusgaenge(),
];

// Steht der Held auf einem Ausgang, geht es weiter. langsam(ausgang) übernimmt Portale und Öffnungen, durch die man geht
export function pruefeAusgang(langsam) {
  const { x, y } = zustand.held;
  const a = offeneAusgaenge().find((e) => Math.hypot(e.ort[0] - x, e.ort[1] - y) < 0.6);
  if (!a) return;
  if (langsam && (a.portal || istEingang(a))) return langsam(a);
  betrete(a.nach, a.an);
}
