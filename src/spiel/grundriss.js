// Rechnet die Formen eines Levels in Kacheln um: Räume, Kreise, Ringe, Wege und Löcher.
import { versperrt } from './eingang.js';

export const LEER = 0;
export const BODEN = 1;
export const STEG = 2; // Weg außerhalb von Räumen und Kreisen
export const VERSTELLT = 3; // sichtbarer Boden, auf dem etwas steht

const strecke = (x, y, [ax, ay], [bx, by]) => {
  const [dx, dy] = [bx - ax, by - ay];
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - ax - dx * t, y - ay - dy * t);
};
const aufWeg = (x, y, [breite, ...punkte]) => punkte.some((p, k) => k && strecke(x, y, punkte[k - 1], p) <= breite / 2);
const imKreis = (x, y, [kx, ky, r]) => Math.hypot(x - kx, y - ky) <= r;
const imRing = (x, y, [kx, ky, r, breite]) => Math.abs(Math.hypot(x - kx, y - ky) - r) <= breite / 2;
export const imRaum = (x, y, [rx, ry, b, h]) => x >= rx && x < rx + b && y >= ry && y < ry + h;

// Was an der Mitte eines Feldes liegt
function feld(x, y, l) {
  if (l.bloecke?.some((b) => b[0] === x - 0.5 && b[1] === y - 0.5)) return LEER;
  if (l.loecher?.some((k) => imKreis(x, y, k))) return LEER;
  const fest =
    l.raeume?.some((r) => imRaum(x, y, r)) ||
    l.kreise?.some((k) => imKreis(x, y, k)) ||
    l.ringe?.some((r) => imRing(x, y, r));
  if (!fest && !l.wege?.some((p) => aufWeg(x, y, p))) return LEER;
  // Große Objekte (viertes Feld: Radius) versperren den Weg
  if (l.objekte.some(([ox, oy, , r]) => r && Math.hypot(x - ox, y - oy) < r)) return VERSTELLT;
  if (l.ausgaenge?.some((a) => versperrt(a, x, y))) return VERSTELLT;
  return fest ? BODEN : STEG;
}

export const grundriss = (l) =>
  Array.from({ length: l.groesse }, (_, j) => Array.from({ length: l.groesse }, (_, i) => feld(i + 0.5, j + 0.5, l)));

// Wände vor einem Raum bleiben niedrig, damit sie nichts verdecken
export const istNiedrig = (felder, i, j) =>
  !felder[j]?.[i] && !!(felder[j - 1]?.[i] || felder[j]?.[i - 1] || felder[j - 1]?.[i - 1]);
