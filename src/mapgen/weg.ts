// Wegsuche (A* mit acht Richtungen) und Glätten des Wegs.
import type { Punkt } from '../core/mathe';

export interface Raster {
  n: number;
  frei(i: number, j: number): boolean;
}

const RICHTUNGEN = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

// Kleiner Haufen: immer das Feld mit den geringsten geschätzten Kosten zuerst.
class Haufen {
  private h: [number, number][] = [];
  get leer() {
    return !this.h.length;
  }
  rein(wert: number, feld: number) {
    const h = this.h;
    let i = h.push([wert, feld]) - 1;
    for (let p = (i - 1) >> 1; i && h[p][0] > h[i][0]; i = p, p = (i - 1) >> 1) [h[p], h[i]] = [h[i], h[p]];
  }
  raus(): number {
    const h = this.h;
    const oben = h[0][1];
    const letzte = h.pop()!;
    if (h.length) {
      h[0] = letzte;
      for (let i = 0, k = 1; k < h.length; k = 2 * i + 1) {
        if (k + 1 < h.length && h[k + 1][0] < h[k][0]) k++;
        if (h[i][0] <= h[k][0]) break;
        [h[i], h[k]] = [h[k], h[i]];
        i = k;
      }
    }
    return oben;
  }
}

function suche(r: Raster, start: number, ziel: number): Int32Array | null {
  const { n } = r;
  const vorher = new Int32Array(n * n).fill(-1);
  const kosten = new Float32Array(n * n).fill(Infinity);
  const offen = new Haufen();
  kosten[start] = 0;
  offen.rein(0, start);
  while (!offen.leer) {
    const feld = offen.raus();
    if (feld === ziel) return vorher;
    const i = feld % n;
    const j = (feld / n) | 0;
    for (const [a, b] of RICHTUNGEN) {
      // Nicht schräg durch Ecken schneiden
      if (!r.frei(i + a, j + b) || (a && b && (!r.frei(i + a, j) || !r.frei(i, j + b)))) continue;
      const neu = (j + b) * n + i + a;
      const k = kosten[feld] + (a && b ? 1.414 : 1);
      if (k >= kosten[neu]) continue;
      kosten[neu] = k;
      vorher[neu] = feld;
      offen.rein(k + Math.hypot((neu % n) - (ziel % n), ((neu / n) | 0) - ((ziel / n) | 0)), neu);
    }
  }
  return null;
}

// Gerade Linie frei? Prüft mit etwas Körperbreite.
export function sichtfrei(r: Raster, a: Punkt, b: Punkt, breite = 0.25): boolean {
  const l = Math.hypot(b.x - a.x, b.y - a.y);
  const schritte = Math.ceil(l / 0.2) || 1;
  for (let k = 0; k <= schritte; k++) {
    const x = a.x + ((b.x - a.x) * k) / schritte;
    const y = a.y + ((b.y - a.y) * k) / schritte;
    for (const dx of [-breite, breite])
      for (const dy of [-breite, breite]) if (!r.frei(Math.floor(x + dx), Math.floor(y + dy))) return false;
  }
  return true;
}

function glaette(r: Raster, von: Punkt, punkte: Punkt[]): Punkt[] {
  const kurz: Punkt[] = [];
  let anker = von;
  for (let i = 0; i < punkte.length - 1; i++) {
    if (!sichtfrei(r, anker, punkte[i + 1])) {
      anker = punkte[i];
      kurz.push(anker);
    }
  }
  if (punkte.length) kurz.push(punkte[punkte.length - 1]);
  return kurz;
}

export function findeWeg(r: Raster, von: Punkt, nach: Punkt): Punkt[] {
  const feld = (p: Punkt) => Math.floor(p.y) * r.n + Math.floor(p.x);
  if (!r.frei(Math.floor(nach.x), Math.floor(nach.y))) return [];
  if (sichtfrei(r, von, nach)) return [{ x: nach.x, y: nach.y }];
  const start = feld(von);
  const vorher = suche(r, start, feld(nach));
  if (!vorher) return [];
  const punkte: Punkt[] = [{ x: nach.x, y: nach.y }];
  for (let p = vorher[feld(nach)]; p >= 0 && p !== start; p = vorher[p])
    punkte.unshift({ x: (p % r.n) + 0.5, y: ((p / r.n) | 0) + 0.5 });
  return glaette(r, von, punkte);
}

// Alle vom Start aus erreichbaren Felder, in einem Durchlauf.
export function erreichbar(r: Raster, von: Punkt): Uint8Array {
  const { n } = r;
  const gesehen = new Uint8Array(n * n);
  const start = Math.floor(von.y) * n + Math.floor(von.x);
  const offen = [start];
  gesehen[start] = 1;
  for (let k = 0; k < offen.length; k++) {
    const i = offen[k] % n,
      j = (offen[k] / n) | 0;
    for (const [a, b] of RICHTUNGEN.slice(0, 4)) {
      const f = (j + b) * n + i + a;
      if (!r.frei(i + a, j + b) || gesehen[f]) continue;
      gesehen[f] = 1;
      offen.push(f);
    }
  }
  return gesehen;
}

// Liegt das Ziel im Wasser oder in einem Hindernis, zählt der letzte begehbare Punkt davor.
export function begehbarVor(r: Raster, ziel: Punkt, von: Punkt): Punkt {
  const weit = Math.hypot(von.x - ziel.x, von.y - ziel.y);
  for (let s = 0; s < weit; s += 0.25) {
    const x = ziel.x + ((von.x - ziel.x) * s) / weit;
    const y = ziel.y + ((von.y - ziel.y) * s) / weit;
    if (r.frei(Math.floor(x), Math.floor(y))) return { x, y };
  }
  return { x: von.x, y: von.y };
}
