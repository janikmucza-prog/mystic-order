// Schatztruhen: springen auf, wenn der Held herantritt, und bleiben danach offen.
import { zustand } from './zustand.js';
import { besonderer, erzeuge } from './gegenstand.js';
import { wirf, legeGold } from './beute.js';
import { karte } from './karte.js';
import { staerkeVon } from './werte.js';
import { wuerfle } from '../kern/mathe.js';
import { melde } from '../kern/ereignisse.js';

const NAH = 1.1;

export const stelleSchaetze = (k) => k.schaetze.map(([x, y, guete]) => ({ x, y, guete, offen: false }));

const ausTruhe = () => {
  const r = Math.random();
  return r < 0.05 ? 3 : r < 0.6 ? 2 : 1;
};

// Güte 1: ein besonderes Stück, Güte 2: dazu ein zweites, oft seltenes
function leere(s) {
  const funde = [besonderer(1, karte.grad), erzeuge(Math.random() < 0.5 ? 'trank' : 'mana')];
  if (s.guete > 1) funde.push(besonderer(ausTruhe(), karte.grad));
  funde.forEach((it, k) => {
    const a = 0.8 + k * 0.9; // fächerförmig vor der Truhe, wo man sie sieht
    wirf(s.x + Math.cos(a) * 0.85, s.y + Math.sin(a) * 0.85, it, s);
  });
  legeGold(s, Math.round(wuerfle(25, 60) * s.guete * staerkeVon(karte.grad)));
}

export function pruefeSchaetze() {
  const { held } = zustand;
  const s = zustand.schaetze.find((o) => !o.offen && Math.hypot(o.x - held.x, o.y - held.y) < NAH);
  if (!s) return;
  s.offen = true;
  leere(s);
  melde('schatz', s);
}
