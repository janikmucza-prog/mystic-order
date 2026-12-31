// Geschwächte Gegner bannen: Eine Kette aus Licht zieht sie ins Gefäß, solange der Held still steht. Treffer werfen ihn zurück.
import { zustand, sage } from './zustand.js';
import { besiege } from './kampf.js';
import { sichtbar } from './ziele.js';
import { gefaess, istVoll, nimmGefangen } from './gefaess.js';
import { WESEN } from '../daten/wesen.js';
import { abstand } from '../kern/mathe.js';
import { melde, bei } from '../kern/ereignisse.js';

const SCHWACH = 0.5; // höchstens so viel Leben darf er noch haben
const SCHWACH_ELITE = 0.3;
const WEIT = 4.5; // Felder
const REISST = 6; // weiter weg reißt die Kette
const DAUER = 1.2; // Sekunden
const DAUER_ELITE = 2.4;
const RUECKSCHLAG = 0.25;

const istReif = (m) => !!WESEN[m.art] && !m.gerufen && m.hp > 0 && m.hp / m.max <= (m.elite ? SCHWACH_ELITE : SCHWACH);

// Alle, die man von hier aus bannen könnte
export const reife = () => sichtbar(WEIT).filter(istReif);

// Den angegriffenen, sonst den nächsten
export function bannziel() {
  const reif = reife();
  return reif.includes(zustand.ziel) ? zustand.ziel : (reif[0] ?? null);
}

export function beginneBann() {
  const m = !zustand.bann && !zustand.tot && bannziel();
  if (!m) return false;
  if (istVoll()) {
    sage(`${gefaess().dein} ist voll. Lass ein Wesen frei`, 2.5);
    return false;
  }
  zustand.bann = { m, t: 0, dauer: m.elite ? DAUER_ELITE : DAUER };
  Object.assign(zustand, { ziel: null, wunsch: null, pfad: [], vorgemerkt: null });
  melde('bann', zustand.bann);
  return true;
}

// Wer losläuft oder zuschlägt, lässt die Kette fallen
const laesstLos = ({ m }) =>
  m.hp <= 0 ||
  !zustand.gegner.includes(m) ||
  zustand.tot ||
  zustand.pfad.length ||
  zustand.held.schlaegt ||
  abstand(m, zustand.held) > REISST;

export function rechneBann(dt) {
  const { bann } = zustand;
  if (!bann) return;
  if (laesstLos(bann)) return (zustand.bann = null);
  const { m } = bann;
  bann.t += dt;
  m.fest = Math.max(m.fest, 0.2);
  if (bann.t < bann.dauer) return;
  zustand.bann = null;
  besiege(m, true);
  nimmGefangen(m);
}

bei('getroffen', () => {
  if (zustand.bann) zustand.bann.t = Math.max(0, zustand.bann.t - RUECKSCHLAG);
});
