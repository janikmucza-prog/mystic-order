// Gefallene: der letzte Hieb reißt die Figur zurück, sie stürzt, schlägt auf und bleibt flach am Boden liegen. Darunter eine Lache.
import { iso, oval } from '../kern/leinwand.js';
import { rnd } from '../kern/mathe.js';
import { glanz } from './effekte.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';
import { STOFFE } from '../daten/stoffe.js';
import { figurVon } from './figuren/verzeichnis.js';
import { zeichneStuerzend } from './figuren/gemalt.js';

export const LIEGT = 14; // Sekunden, die besiegte Gegner zu sehen sind
const [REISST, AUFSCHLAG, RUHT] = [0.1, 0.56, 0.78]; // Sekunden: Kippen beginnt, Körper am Boden, letztes Nachfedern

const begrenzt = (v) => Math.max(0, Math.min(1, v));

// Die Lache breitet sich nach dem Aufschlag langsam aus, Spritzer liegen in Wurfrichtung davor
function zeichneLache(g, { x, y, seit, gross, farbe, quer, tief, wucht }) {
  const p = begrenzt((seit - AUFSCHLAG + 0.1) / 1.3) ** 0.6;
  oval(g, x, y, 48 * p * gross, 22 * p * gross, farbe);
  if (seit < AUFSCHLAG - 0.15 || !wucht) return;
  for (let k = 0; k < 9; k++) {
    const weit = (24 + rnd(k, x) * 62) * gross * (0.6 + wucht * 0.5);
    const [sx, sy] = [quer * weit + (rnd(x, k) - 0.5) * 44, tief * weit * 0.5 + (rnd(k, y) - 0.5) * 24];
    const r = 2 + rnd(y, k) ** 2 * 6;
    oval(g, x + sx, y + sy, r * 1.5, r * 0.7, farbe);
  }
}

// Staub, den der Körper beim Aufschlag hochwirft
function zeichneStaub(g, x, y, seit, gross) {
  const p = (seit - AUFSCHLAG) / 0.5;
  if (p < 0 || p > 1) return;
  for (let k = 0; k < 7; k++) {
    const a = k * 0.9;
    const [sx, sy] = [Math.cos(a) * (26 + 26 * p) * gross, Math.sin(a) * (11 + 9 * p) * gross];
    const r = (9 + 12 * p) * gross;
    oval(g, x + sx, y + sy - 8 * p, r, r * 0.6, `rgba(120,108,94,${0.2 * (1 - p)})`);
  }
}

// l: { x, y, art, elite, her, weg, wucht }, seit: Sekunden seit dem Tod. Der Held hat keine Wurfrichtung, er sackt zusammen.
export function zeichneLeichnam(g, { x, y, art, elite, her = [x, y], weg = [0, 0], wucht = 0 }, seit) {
  const figur = figurVon(art, elite);
  const gross = figur.hoehe / 120;
  const flug = 1 - (1 - begrenzt(seit / AUFSCHLAG)) ** 2;
  const [px, py] = iso(her[0] + (x - her[0]) * flug, her[1] + (y - her[1]) * flug);
  const [quer, tief] = [weg[0] - weg[1], weg[0] + weg[1]];
  const kippt = begrenzt((seit - REISST) / (AUFSCHLAG - REISST)) ** 1.7;
  // Hebt im Flug ab und federt nach dem Aufschlag einmal kurz nach
  const nach = seit > AUFSCHLAG ? Math.sin(begrenzt((seit - AUFSCHLAG) / (RUHT - AUFSCHLAG)) * Math.PI) * 5 : 0;
  const hoch = Math.sin(begrenzt(seit / AUFSCHLAG) * Math.PI) * 16 * wucht + nach * (0.3 + wucht * 0.7);
  const farbe = STOFFE[GEGNER[art]?.stoff || 'fleisch'].lache;
  g.globalAlpha = begrenzt((LIEGT - seit) / 3);
  zeichneLache(g, { x: px, y: py, seit, gross, farbe, quer, tief, wucht });
  zeichneStuerzend(g, figur, px, py - hoch * gross, {
    kippt,
    seite: Math.abs(quer) > 0.1 ? Math.sign(quer) : art === 'held' || rnd(x, y) > 0.5 ? 1 : -1,
    // Der Oberkörper fliegt dem Rest voraus
    bieg: kippt < 1 && {
      lehnen: [quer * 1.2 * (1 - kippt) * begrenzt(seit / 0.05), tief * (1 - kippt)],
      hocke: 0.12 * begrenzt(seit / REISST) * (1 - kippt),
    },
    toenung: wucht && seit < 0.03 ? 'blitz' : '',
  });
  zeichneStaub(g, px, py, seit, gross);
  g.globalAlpha = 1;
}

// Schwaches Glimmen, damit der eigene Leichnam zu finden ist
export function zeichneGlimmen(g, x, y, t) {
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.26 + Math.sin(t * 2) * 0.1;
  g.drawImage(glanz('255,165,60'), x - 40, y - 42, 80, 60);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}
