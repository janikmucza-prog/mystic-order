// Alle Datentypen des Spielstands. Keine Logik.
import type { Punkt } from '../core/mathe';
import type { Zufall } from '../core/zufall';
import type { Karte } from '../mapgen/karte';

export type Attribut = 'str' | 'ges' | 'vit' | 'ene';
export type Attribute = Record<Attribut, number>;
export type Qualitaet = 'normal' | 'magisch' | 'selten';

export interface Gegenstand {
  art: string;
  name: string;
  symbol: string;
  qualitaet: Qualitaet;
  platz?: string;
  trank?: 'leben' | 'mana';
  schaden?: [number, number];
  verteidigung?: number;
  bonus: Partial<Record<string, number>>;
}

export interface Wesen extends Punkt {
  vx: number; // Position im vorigen Takt, für weiches Zeichnen
  vy: number;
  blick: number;
  pfad: Punkt[];
  pause: number; // bis zum nächsten Angriff
  starr: number; // betäubt oder unterbrochen
}

export interface Held extends Wesen {
  schlag: number; // Restzeit der Schlagbewegung
}

export interface Monster extends Wesen {
  id: number;
  art: string;
  stufe: number;
  leben: number;
  maxLeben: number;
  heim: Punkt;
  wach: boolean;
  ausholen: number; // Restzeit der Ankündigung, 0 = greift nicht an
  angriffsPunkt: Punkt;
  blitzt: number;
  brand: { rest: number; proSekunde: number } | null;
}

export interface Geschoss extends Punkt {
  vx: number;
  vy: number;
  dx: number;
  dy: number;
  rest: number;
  von: Monster;
}

export interface Beute extends Punkt {
  gold?: number;
  item?: Gegenstand;
  liegengelassen?: boolean;
}

export interface Effekt extends Punkt {
  art: 'staub' | 'salz' | 'hall' | 'glut';
  t: number;
}

export interface Schwebetext extends Punkt {
  text: string;
  farbe: string;
  t: number;
}

export type Befehl =
  | { art: 'nichts' }
  | { art: 'laufe' }
  | { art: 'angriff'; ziel: Monster }
  | { art: 'hebe'; beute: Beute }
  | { art: 'fertigkeit'; id: string; punkt: Punkt };

export type Meldung = 'geaendert' | 'neueKarte' | 'gefallen';

export interface Spielstand {
  seed: number;
  zufall: Zufall;
  karte: Karte;
  erkundet: Uint8Array;
  held: Held;
  monster: Monster[];
  geschosse: Geschoss[];
  beute: Beute[];
  effekte: Effekt[];
  texte: Schwebetext[];
  befehl: Befehl;
  klasse: 'glockenschmied';
  stufe: number;
  erfahrung: number;
  punkte: number;
  fertigkeitspunkte: number;
  gold: number;
  attribute: Attribute;
  angelegt: Partial<Record<string, Gegenstand>>;
  beutel: Gegenstand[];
  leben: number;
  mana: number;
  grundton: boolean;
  glut: number; // Restzeit Glutbeschlag
  heilt: { leben: number; mana: number }; // Restzeit der Tränke
  tot: boolean;
  pause: boolean;
  meldungen: Meldung[];
}
