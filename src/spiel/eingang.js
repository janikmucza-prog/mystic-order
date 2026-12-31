// Rechnet mit Eingängen, durch die man hindurchgeht: wo hinein, wo davor, was Fels und Mauer versperren.
import { EINGAENGE } from '../daten/eingaenge.js';

const DAVOR = 1.4; // Felder zwischen Öffnung und Ankunft

export const istEingang = (a) => !!EINGAENGE[a.bild];

// Punkt so viele Felder hinter der Öffnung (mit Minus davor) und quer dazu
export const punktAn = ({ ort: [x, y], spiegel }, hinein, quer = 0) =>
  spiegel ? [x - hinein, y + quer] : [x + quer, y - hinein];

export const davor = (a) => punktAn(a, -DAVOR);

// Wie weit ist (x, y) schon durch die Öffnung?
export const wieTief = ({ ort, spiegel }, x, y) => (spiegel ? ort[0] - x : ort[1] - y);

// Steht an der Mitte dieses Feldes der Fels oder die Mauer eines Eingangs? Vor der Öffnung bleibt immer frei.
export function versperrt(a, x, y) {
  if (!istEingang(a) || a.nachSieg) return false;
  if (Math.floor(a.ort[0]) === Math.floor(x) && Math.floor(a.ort[1]) === Math.floor(y)) return false;
  return EINGAENGE[a.bild].sperrt.some(([hinein, quer, r]) => {
    const [px, py] = punktAn(a, hinein, quer);
    return Math.hypot(px - x, py - y) < r;
  });
}

// Der Ausgang, aus dem man tritt, wenn man aus dem Level von kommt
export const gegenstueck = (ausgaenge, von) => ausgaenge.find((a) => a.nach === von && istEingang(a) && !a.nachSieg);
