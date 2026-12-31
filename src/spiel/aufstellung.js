// Stellt die Gegner eines Levels auf: Einzelne, Rudel aus kleinen Gegnern und Elite-Gegner.
import { neuerGegner } from './zustand.js';
import { istBoden } from './karte.js';
import { freieSicht } from './wegsuche.js';
import { wuerfle } from '../kern/mathe.js';

export const RUDEL = [5, 8]; // so viele gehören zusammen, wenn das Level nichts anderes sagt
const WEIT = 0.62; // Felder zwischen zweien
const ANFUEHRER = 4; // Elite in dieser Nähe gehört zum Rudel
const DREHUNG = 2.4; // Winkel von einem Platz zum nächsten, ergibt eine lockere Schnecke

// Plätze um die Mitte, von ihr aus frei zu sehen
function plaetze([x, y], anzahl) {
  const mitte = { x, y };
  const frei = [];
  for (let k = 0; frei.length < anzahl && k < 90; k++) {
    const r = WEIT * Math.sqrt(k);
    const p = { x: x + Math.cos(k * DREHUNG) * r, y: y + Math.sin(k * DREHUNG) * r };
    if (istBoden(p.x, p.y) && freieSicht(mitte, p)) frei.push(p);
  }
  return frei;
}

export function stelleAuf({ gegner, rudel, elite }, kraft) {
  const alle = gegner.map((g) => neuerGegner(g, kraft));
  const anfuehrer = elite.map(([x, y, art, zug, name]) => neuerGegner([x, y, art, { zug, name }], kraft));
  rudel.forEach(([x, y, art, anzahl = wuerfle(...RUDEL)], nr) => {
    for (const p of plaetze([x, y], anzahl))
      alle.push(Object.assign(neuerGegner([p.x, p.y, art], kraft), { rudel: nr + 1, eile: 0.9 + Math.random() * 0.2 }));
    for (const m of anfuehrer) if (Math.hypot(m.x - x, m.y - y) < ANFUEHRER) m.rudel = nr + 1;
  });
  return [...alle, ...anfuehrer];
}

// Sieht oder spürt einer den Helden, kommt das ganze Rudel
export function weckeRudel(m, alle) {
  if (!m.rudel || m.geweckt) return;
  for (const o of alle) if (o.rudel === m.rudel) o.wach = o.geweckt = true;
}
