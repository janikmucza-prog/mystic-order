// Legt ein neues Spiel an und wechselt das Gebiet.
import klassen from '../../data/klassen.json';
import { Zufall } from '../core/zufall';
import { werte } from '../entities/held';
import { neuesMonster } from '../entities/monster';
import type { Spielstand } from '../entities/typen';
import { erzeuge, type GrundArt } from '../items/gegenstand';
import { erzeugeKarte } from '../mapgen/karte';

export function betreteGebiet(s: Spielstand, seed: number): void {
  const karte = erzeugeKarte(seed);
  Object.assign(s, {
    seed,
    karte,
    erkundet: new Uint8Array(karte.n * karte.n),
    monster: karte.plaetze.map((p, i) => neuesMonster(i, p.art, karte.stufe, p.x, p.y)),
    geschosse: [],
    beute: [],
    effekte: [],
    texte: [],
    befehl: { art: 'nichts' },
  });
  Object.assign(s.held, { ...karte.start, vx: karte.start.x, vy: karte.start.y, pfad: [] });
  s.meldungen.push('neueKarte');
}

export function neuesSpiel(seed: number): Spielstand {
  const zufall = new Zufall(seed ^ 0x5eed);
  const klasse = 'glockenschmied';
  const k = klassen[klasse];
  const s = {
    zufall,
    klasse,
    held: { x: 0, y: 0, vx: 0, vy: 0, blick: 0.8, pfad: [], pause: 0, starr: 0, schlag: 0 },
    stufe: 1,
    erfahrung: 0,
    punkte: 0,
    fertigkeitspunkte: 0,
    gold: 0,
    attribute: { ...k.attribute },
    angelegt: {},
    beutel: k.startBeutel.map((a) => erzeuge(a as GrundArt, zufall)),
    leben: 0,
    mana: 0,
    grundton: false,
    glut: 0,
    heilt: { leben: 0, mana: 0 },
    tot: false,
    pause: false,
    meldungen: [],
  } as unknown as Spielstand;
  for (const art of k.startAusruestung) {
    const it = erzeuge(art as GrundArt, zufall);
    s.angelegt[it.platz!] = it;
  }
  betreteGebiet(s, seed);
  s.leben = werte(s).maxLeben;
  s.mana = werte(s).maxMana;
  return s;
}
