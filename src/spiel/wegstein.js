// Wegsteine: Wer einmal auf einem gestanden hat, kann von jedem anderen aus dorthin reisen. Jede Flut hat ihre eigenen.
import { zustand } from './zustand.js';
import { karte } from './karte.js';
import { LEVEL, SIEDLUNG } from '../daten/level/verzeichnis.js';
import { beginneUebergang } from './uebergang.js';
import { melde } from '../kern/ereignisse.js';

const NAH = 1.1; // Felder, ab denen der Stein den Helden spürt

export const MIT_STEIN = Object.keys(LEVEL).filter((id) => LEVEL[id].wegstein);
const marke = (id, flut = zustand.flut) => `${flut}-${id}`;

// Der Stein in der Siedlung ist immer wach
export const istWach = (id) => id === SIEDLUNG || zustand.wegsteine.has(marke(id));

// Stände von vor den Wegsteinen: Wo man schon war, sind sie wach
export const steineAus = (entdeckt) => [...entdeckt].filter((id) => LEVEL[id].wegstein).map((id) => marke(id, 0));

export const steinHier = () => karte.wegstein && { x: karte.wegstein[0], y: karte.wegstein[1], id: 'wegstein' };

const stehtDarauf = (s) => !!s && Math.hypot(s.x - zustand.held.x, s.y - zustand.held.y) < NAH;

// Beim ersten Betreten erwacht der Stein
export function pruefeWegstein() {
  if (istWach(karte.id) || !stehtDarauf(steinHier())) return;
  zustand.wegsteine.add(marke(karte.id));
  melde('steinwach');
  melde('geaendert');
}

export function reiseZu(id) {
  if (id === karte.id || !istWach(id) || !stehtDarauf(steinHier())) return false;
  const [x, y] = LEVEL[id].wegstein;
  beginneUebergang({ art: 'stein', nach: id, an: [x, y], ort: [...karte.wegstein] });
  return true;
}
