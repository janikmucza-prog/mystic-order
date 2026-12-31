// Baut aus dem Bauplan eines Levels und einer Saat eine fertige Höhle. Gleiche Saat, gleiche Höhle.
import { wuerfler } from '../../kern/mathe.js';
import { plane } from './plan.js';
import { grabe } from './gelaende.js';
import { platzwart } from './platzwart.js';
import { richteEin } from './einrichtung.js';
import { bevoelkere } from './bewohner.js';
import { BODEN } from '../grundriss.js';
import { davor, punktAn } from '../eingang.js';
import { EINGAENGE } from '../../daten/eingaenge.js';

const VORN = 0.3; // Abstand der Öffnung von der Wand
const quer = [-1, 0, 1];

// Sucht im ersten Raum die Wand, in der die Öffnung nach draußen am besten sitzt: weit hinten im Bild, davor Platz
function setzeAusgang({ felder }, { x, y, r }, ausgang) {
  const offen = (i, j) => (felder[j]?.[i] ? 1 : 0);
  const stellen = [];
  for (let j = Math.floor(y - r); j <= y + r; j++)
    for (let i = Math.floor(x - r); i <= x + r; i++)
      for (const spiegel of [false, true]) {
        const feld = (hinein, q) => (spiegel ? offen(i - hinein, j + q) : offen(i + q, j - hinein));
        if (!feld(0, 0) || feld(1, 0) || !feld(-1, 0)) continue;
        const mangel = quer.reduce((s, q) => s + 3 * feld(1, q) + 2 * feld(2, q) + 2 - feld(0, q) - feld(-1, q), 0);
        stellen.push({ i, j, spiegel, note: mangel * 1.5 + i + j });
      }
  const { i, j, spiegel } = stellen.reduce((a, b) => (b.note < a.note ? b : a));
  for (const q of quer) for (const v of [0, 1]) felder[spiegel ? j + q : j + v][spiegel ? i + v : i + q] = BODEN;
  return { ...ausgang, spiegel, ort: spiegel ? [i + VORN, j + 0.5] : [i + 0.5, j + VORN] };
}

// Loch in die Tiefe, mitten im letzten Raum, ringsum ist Platz
function setzeAbstieg({ felder }, { x, y }, abstieg) {
  const [i, j] = [Math.floor(x), Math.floor(y) + 1];
  for (const q of [-2, ...quer, 2]) for (const v of [-3, -2, -1, 0, 1, 2]) felder[j + v][i + q] = BODEN;
  return { ...abstieg, ort: [i + 0.5, j + 0.4] };
}

// Gibt dieselben Felder zurück wie ein von Hand gebautes Level, dazu felder, gemauert, spuren und schaetze
export function baueHoehle({ bauplan }, saat) {
  const z = wuerfler(saat);
  const plan = plane(z, bauplan);
  for (const r of plan.raeume) r.teil = bauplan.teile[r.name];
  const { felder, gemauert } = grabe(z, plan, bauplan);
  const ausgaenge = [setzeAusgang({ felder }, plan.anfang, bauplan.ausgang)];
  if (bauplan.abstieg) ausgaenge.push(setzeAbstieg({ felder }, plan.ende, bauplan.abstieg));
  const start = davor(ausgaenge[0]);
  const platz = platzwart(z, { felder, gemauert }, [start, ...ausgaenge.map((a) => a.ort), ...ausgaenge.map(davor)]);
  for (const a of ausgaenge)
    for (const [hinein, q, r] of EINGAENGE[a.bild].sperrt) platz.sperre(...punktAn(a, hinein, q), r);
  return {
    groesse: bauplan.groesse,
    felder,
    gemauert,
    start,
    ...richteEin(z, plan, platz),
    ...bevoelkere(z, plan, platz, bauplan.elite),
    ausgaenge,
  };
}
