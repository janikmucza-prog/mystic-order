// Boden in Kacheln von 10×10 Feldern vorzeichnen und zwischenspeichern.
import { ISO_B, ISO_H } from '../core/iso';
import { streu } from '../core/mathe';
import { Boden, type Karte } from '../mapgen/karte';
import { backe } from './leinwand';
import { TEXTUREN } from './texturen';

export const BLOCK = 10;
const T = 128; // Zeicheneinheiten je Feld
const RANG = [0, 2, 1, 3, 0];
const bloecke = new Map<string, HTMLCanvasElement>();
let karteImSpeicher: Karte | null = null;

const art = (k: Karte, i: number, j: number) =>
  i < 0 || j < 0 || i >= k.n || j >= k.n ? Boden.Wasser : k.boden[j * k.n + i];

function muster(g: CanvasRenderingContext2D, a: number) {
  return g.createPattern(TEXTUREN[a], 'repeat')!;
}

// Stellen, an denen höher liegender Boden in den Nachbarn ausfranst.
function fransen(k: Karte, i: number, j: number, a: number): [number, number, number, boolean][] {
  const punkte: [number, number, number, boolean][] = [];
  for (const [di, dj] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ]) {
    const b = art(k, i + di, j + dj);
    if (b === Boden.Steg || RANG[b] >= RANG[a]) continue;
    for (let n = 0; n < 5; n++) {
      const t = (n + streu(i * 3 + n, j)) / 5;
      const x = (i + (di === 0 ? t : di > 0 ? 1 : 0)) * T;
      const y = (j + (dj === 0 ? t : dj > 0 ? 1 : 0)) * T;
      punkte.push([x, y, 14 + streu(i + n, j * 5) * 26, b === Boden.Wasser]);
    }
  }
  return punkte;
}

function kreise(g: CanvasRenderingContext2D, punkte: [number, number, number, boolean][], zusatz: number) {
  g.beginPath();
  for (const [x, y, r] of punkte) {
    g.moveTo(x + r + zusatz, y);
    g.arc(x, y, r + zusatz, 0, 7);
  }
  g.fill();
}

function zierde(g: CanvasRenderingContext2D, i: number, j: number, a: number) {
  if (a === Boden.Wiese && streu(i, j * 3) > 0.45) {
    for (let n = 0; n < 7; n++) {
      const x = (i + streu(i, n)) * T,
        y = (j + streu(n, j)) * T;
      g.strokeStyle = n % 3 ? '#7f916acc' : '#2b3526cc';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - 14 + streu(j, n) * 8, y - 22);
      g.stroke();
    }
  } else if (a === Boden.Schlamm && streu(j, i * 7) > 0.86) {
    g.fillStyle = 'rgba(40,74,76,.55)';
    for (let n = 0; n < 4; n++) {
      g.beginPath();
      g.arc((i + 0.2 + streu(i, n) * 0.6) * T, (j + 0.2 + streu(n, j) * 0.6) * T, 10 + streu(i + n, j) * 16, 0, 7);
      g.fill();
    }
  } else if (a === Boden.Salz && streu(i * 11, j) > 0.8) {
    g.fillStyle = 'rgba(227,220,200,.7)';
    for (let n = 0; n < 6; n++) g.fillRect((i + streu(i, n)) * T, (j + streu(n, j)) * T, 9, 9);
  }
}

function steg(g: CanvasRenderingContext2D, i: number, j: number) {
  g.fillStyle = muster(g, Boden.Steg);
  g.fillRect(i * T - 3, j * T - 3, T + 6, T + 6);
  g.fillStyle = 'rgba(11,21,24,.75)';
  for (let n = 0; n <= 4; n++) g.fillRect(i * T - 3, j * T + n * 32 - 2, T + 6, 4);
}

function male(g: CanvasRenderingContext2D, k: Karte, bx: number, by: number) {
  const i0 = bx * BLOCK,
    j0 = by * BLOCK;
  g.translate(-((i0 - j0 - BLOCK) * ISO_B) / 2, -((i0 + j0) * ISO_H) / 2);
  g.transform(ISO_B / 2 / T, ISO_H / 2 / T, -ISO_B / 2 / T, ISO_H / 2 / T, 0, 0);
  g.beginPath();
  g.rect(i0 * T - 1, j0 * T - 1, BLOCK * T + 2, BLOCK * T + 2);
  g.clip();
  const felder: [number, number, number][] = [];
  for (let j = j0 - 1; j <= j0 + BLOCK; j++)
    for (let i = i0 - 1; i <= i0 + BLOCK; i++) felder.push([i, j, art(k, i, j)]);
  for (const [i, j, a] of felder) {
    g.fillStyle = muster(g, a === Boden.Steg ? Boden.Wasser : a);
    g.fillRect(i * T - 0.5, j * T - 0.5, T + 1, T + 1);
  }
  // Ausfransen in Reihenfolge der Höhe: erst Schaum am Ufer, dann das Land darüber
  const ufer = felder.flatMap(([i, j, a]) => (RANG[a] ? fransen(k, i, j, a).filter((p) => p[3]) : []));
  g.fillStyle = 'rgba(227,220,200,.13)';
  kreise(g, ufer, 12);
  for (const a of [Boden.Schlamm, Boden.Wiese, Boden.Salz]) {
    g.fillStyle = muster(g, a);
    kreise(
      g,
      felder.flatMap(([i, j, b]) => (b === a ? fransen(k, i, j, a) : [])),
      0,
    );
  }
  for (const [i, j, a] of felder) if (a === Boden.Steg) steg(g, i, j);
  for (const [i, j, a] of felder) zierde(g, i, j, a);
}

// Gibt das Bild eines Blocks und seine linke obere Ecke in Weltpunkten zurück.
export function block(k: Karte, bx: number, by: number) {
  if (karteImSpeicher !== k) {
    bloecke.clear();
    karteImSpeicher = k;
  }
  const schluessel = bx + ',' + by;
  let bild = bloecke.get(schluessel);
  const w = BLOCK * ISO_B,
    h = BLOCK * ISO_H;
  if (bild) bloecke.delete(schluessel);
  else bild = backe(w, h, (g) => male(g, k, bx, by), 1.25);
  bloecke.set(schluessel, bild);
  if (bloecke.size > 24) bloecke.delete(bloecke.keys().next().value!);
  const i0 = bx * BLOCK,
    j0 = by * BLOCK;
  return { bild, x: ((i0 - j0 - BLOCK) * ISO_B) / 2, y: ((i0 + j0) * ISO_H) / 2, w, h };
}
