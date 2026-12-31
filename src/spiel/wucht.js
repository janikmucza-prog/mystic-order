// Wie sich ein Einschlag anfühlt: Beim Hieb steht alles einen Augenblick still, und das Bild bebt.
import { zustand } from './zustand.js';

const [HALT, HALT_WUCHT, HALT_TOD] = [0.055, 0.025, 0.02]; // Sekunden: immer, bei voller Wucht dazu, wenn einer fällt
const BEBT = 0.3; // Sekunden
let einschlag = null; // der heftigste Treffer seit dem letzten Hieb

// Jeder Treffer meldet sich hier. weg: Richtung auf der Karte, tot: er war der letzte
export function merkeEinschlag(wucht, weg, tot = false) {
  if (!einschlag || wucht > einschlag.wucht) einschlag = { wucht, weg, tot: tot || !!einschlag?.tot };
  else if (tot) einschlag.tot = true;
}

export const bebe = (staerke, weg) => (zustand.beben = { t: 0, staerke, weg });

// Der Hieb ist durch: Was er getroffen hat, bestimmt Stillstand und Beben. Zauber und Pfeile von vorher zählen nicht mit.
export function lande() {
  if (einschlag) {
    const { wucht, weg, tot } = einschlag;
    zustand.halt = HALT + wucht * HALT_WUCHT + (tot ? HALT_TOD : 0);
    bebe(1.2 + wucht * 2.2 + (tot ? 0.8 : 0), weg);
  }
  einschlag = null;
}
export const vergissEinschlag = () => (einschlag = null);

const [LANGSAM, ANLAUF] = [0.3, 0.35]; // so schnell läuft die Zeit nach einem Sieg, und so lange braucht sie zurück

// Je Bild: die vergangene Zeit, nach einem großen Sieg gedehnt
export function dehneZeit(dt) {
  if (!(zustand.zeitlupe > 0)) return dt;
  zustand.zeitlupe -= dt;
  return dt * Math.min(1, LANGSAM + (1 - LANGSAM) * Math.max(0, 1 - zustand.zeitlupe / ANLAUF));
}

// Je Bild. Gibt zurück, ob die Welt gerade stillsteht
export function halteInne(dt) {
  if (zustand.beben && (zustand.beben.t += dt) > BEBT) zustand.beben = null;
  if (!(zustand.halt > 0)) return false;
  zustand.halt -= dt;
  return true;
}
