// Gefallene: die Figur kippt um und liegt flach am Boden, darunter eine dunkle Lache.
import { oval } from '../kern/leinwand.js';
import { rnd } from '../kern/mathe.js';
import { bild } from './bilder.js';
import { glanz } from './effekte.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';
import { STOFFE } from '../daten/stoffe.js';
import { figurVon } from './figuren/verzeichnis.js';

export const LIEGT = 14; // Sekunden, die besiegte Gegner zu sehen sind
const KIPPT = 0.38; // Sekunden bis zum Liegen

const zwischen = (a, b, p) => a + (b - a) * p;

// art: 'held' oder Gegnerart, seit: Sekunden seit dem Tod
export function zeichneLeichnam(g, x, y, art, seit, elite) {
  const figur = figurVon(art, elite);
  const b = bild(`figuren/${figur.bild}-vorn`);
  if (!b) return;
  const k = figur.hoehe / b.height;
  const p = Math.min(1, seit / KIPPT) ** 2;
  const seite = art === 'held' || rnd(x, y) > 0.5 ? 1 : -1;
  const gross = figur.hoehe / 120;
  g.globalAlpha = Math.min(1, (LIEGT - seit) / 3);
  oval(g, x, y, 46 * p * gross, 21 * p * gross, STOFFE[GEGNER[art]?.stoff || 'fleisch'].lache);
  g.save();
  g.translate(x, y);
  // Bildachsen von aufrecht zu flach auf dem Boden: der Kopf zeigt am Ende nach hinten
  const [a, c] = [zwischen(1, 0.61, p), zwischen(0, -0.79, p)];
  g.transform(seite * a * k, zwischen(0, 0.37, p) * k, seite * c * k, zwischen(1, 0.37, p) * k, 0, 0);
  g.drawImage(b, -b.width / 2, zwischen(-b.height, -b.height / 2, p));
  g.restore();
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
