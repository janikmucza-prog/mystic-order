// Weiß beim Einrichten einer Höhle, wo noch Platz ist, und achtet darauf, dass jeder Winkel erreichbar bleibt.
import { BODEN, VERSTELLT, istNiedrig } from '../grundriss.js';
import { erreichbar } from './gelaende.js';

export const ABSTAND = 0.85; // Felder zwischen zwei Dingen
const VORM_START = 1.7; // so weit bleibt es um Treppe und Ankunft frei

// g: { felder, gemauert }, start: [[x, y], ...] Stellen, die frei bleiben müssen
export function platzwart(z, { felder, gemauert }, start) {
  const belegt = start.map(([x, y]) => [x, y, VORM_START]);
  const sichtbar = (x, y) => !!felder[Math.floor(y)]?.[Math.floor(x)];
  const boden = (x, y) => felder[Math.floor(y)]?.[Math.floor(x)] === BODEN;
  const frei = (x, y, r = ABSTAND) =>
    boden(x, y) && belegt.every(([a, b, q]) => Math.hypot(a - x, b - y) > Math.max(r, q));

  return {
    sichtbar,
    boden,
    frei,
    mauer: (i, j) => !!gemauert[j]?.[i] && !felder[j][i],
    niedrig: (i, j) => istNiedrig(felder, i, j),
    belege: (x, y, r = ABSTAND) => belegt.push([x, y, r]),

    // Alle begehbaren Felder eines Raums
    felderIn({ x, y, r }) {
      const liste = [];
      for (let j = Math.floor(y - r); j <= y + r; j++)
        for (let i = Math.floor(x - r); i <= x + r; i++) if (boden(i, j)) liste.push([i, j]);
      return liste;
    },

    // Das begehbare Feld, das der Raummitte am nächsten liegt
    naechstes({ x, y, r }) {
      const weit = ([i, j]) => Math.hypot(i + 0.5 - x, j + 0.5 - y);
      const [i, j] = this.felderIn({ x, y, r: r + 2 }).reduce((a, b) => (weit(b) < weit(a) ? b : a));
      return [i + 0.5, j + 0.5];
    },

    // Freier Platz im Umkreis, zuerst genau am Anker
    suche([x, y], weit, r) {
      for (let k = 0; k < 24; k++) {
        const [a, d] = [z() * 6.3, k || weit ? z.von(weit * 0.45, weit || 0.9) : 0];
        const p = [x + Math.cos(a) * d, y + Math.sin(a) * d];
        if (frei(...p, r)) return p;
      }
      return null;
    },

    // Versperrt den Boden im Umkreis r. Würde dadurch etwas unerreichbar, bleibt alles, wie es war.
    sperre(x, y, r) {
      const zu = [];
      for (let j = Math.floor(y - r); j <= y + r; j++)
        for (let i = Math.floor(x - r); i <= x + r; i++)
          if (boden(i, j) && Math.hypot(i + 0.5 - x, j + 0.5 - y) < r) zu.push([i, j]);
      const vorher = erreichbar(felder, ...start[0]).size;
      zu.forEach(([i, j]) => (felder[j][i] = VERSTELLT));
      if (erreichbar(felder, ...start[0]).size === vorher - zu.length) return true;
      zu.forEach(([i, j]) => (felder[j][i] = BODEN));
      return false;
    },
  };
}
