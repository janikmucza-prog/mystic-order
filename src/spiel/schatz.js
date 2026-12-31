// Schatztruhen: springen auf, wenn der Held herantritt, und bleiben danach offen.
import { zustand, sage } from './zustand.js';
import { besonderer, erzeuge } from './gegenstand.js';
import { lege, legeGold } from './beute.js';
import { karte, istBoden } from './karte.js';
import { staerkeVon } from './werte.js';
import { wuerfle } from '../kern/mathe.js';
import { melde } from '../kern/ereignisse.js';

const NAH = 1.1;

export const stelleSchaetze = (k) => k.schaetze.map(([x, y, guete]) => ({ x, y, guete, offen: false }));

// Güte 1: ein besonderes Stück, Güte 2: dazu ein zweites, oft seltenes
function leere(s) {
  const funde = [besonderer(1), erzeuge(Math.random() < 0.5 ? 'trank' : 'mana')];
  if (s.guete > 1) funde.push(besonderer(Math.random() < 0.6 ? 2 : 1));
  funde.forEach((it, k) => {
    const a = 0.8 + k * 0.9; // fächerförmig vor der Truhe, wo man sie sieht
    const [x, y] = [s.x + Math.cos(a) * 0.85, s.y + Math.sin(a) * 0.85];
    lege(...(istBoden(x, y) ? [x, y] : [s.x, s.y]), it);
  });
  legeGold(s, Math.round(wuerfle(25, 60) * s.guete * staerkeVon(karte.grad)));
}

export function pruefeSchaetze() {
  const { held } = zustand;
  const s = zustand.schaetze.find((o) => !o.offen && Math.hypot(o.x - held.x, o.y - held.y) < NAH);
  if (!s) return;
  s.offen = true;
  leere(s);
  sage('Truhe geöffnet');
  melde('schatz', s);
}
