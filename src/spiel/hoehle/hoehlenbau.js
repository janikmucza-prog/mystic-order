// Baut aus dem Bauplan eines Levels und einer Saat eine fertige Höhle. Gleiche Saat, gleiche Höhle.
import { wuerfler } from '../../kern/mathe.js';
import { plane } from './plan.js';
import { grabe } from './gelaende.js';
import { platzwart } from './platzwart.js';
import { richteEin } from './einrichtung.js';
import { bevoelkere } from './bewohner.js';
import { BODEN } from '../grundriss.js';

// Treppe und Ankunft im ersten Raum, ein gutes Stück auseinander
function eingang(felder, { x, y, r }) {
  const orte = [];
  for (let j = Math.floor(y - r); j <= y + r; j++)
    for (let i = Math.floor(x - r); i <= x + r; i++) if (felder[j]?.[i] === BODEN) orte.push([i + 0.5, j + 0.5]);
  const treppe = orte.reduce((a, b) => (b[0] + b[1] < a[0] + a[1] ? b : a)); // hinten im Bild, damit sie nichts verdeckt
  const weit = ([a, b]) => Math.abs(Math.hypot(a - treppe[0], b - treppe[1]) - 2.4);
  return { treppe, start: orte.reduce((a, b) => (weit(b) < weit(a) ? b : a)) };
}

// Gibt dieselben Felder zurück wie ein von Hand gebautes Level, dazu felder, gemauert, spuren und schaetze
export function baueHoehle({ bauplan }, saat) {
  const z = wuerfler(saat);
  const plan = plane(z, bauplan);
  for (const r of plan.raeume) r.teil = bauplan.teile[r.name];
  const { felder, gemauert } = grabe(z, plan, bauplan.groesse);
  const { treppe, start } = eingang(felder, plan.anfang);
  const platz = platzwart(z, { felder, gemauert }, [start, treppe]);
  return {
    groesse: bauplan.groesse,
    felder,
    gemauert,
    start,
    ...richteEin(z, plan, platz),
    ...bevoelkere(z, plan, platz, bauplan.elite),
    ausgaenge: [{ ...bauplan.ausgang, ort: treppe }],
  };
}
