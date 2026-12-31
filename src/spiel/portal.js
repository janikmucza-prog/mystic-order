// Rückkehrportal: Die Portalrolle öffnet hier und in der Siedlung je ein Tor. Wer zurückgeht, schließt beide.
import { zustand } from './zustand.js';
import { karte, istBoden } from './karte.js';
import { LEVEL, SIEDLUNG } from '../daten/level/verzeichnis.js';

const WEITE = 1.4; // Felder zwischen Held und Tor

export function oeffnePortal() {
  const { held } = zustand;
  let ort = [held.x, held.y];
  // Bevorzugt hinter dem Helden (im Bild weiter oben), damit das Tor ihn nicht verdeckt
  for (let k = 0; k < 16; k++) {
    const a = -Math.PI * 0.75 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (Math.PI / 8);
    const [x, y] = [held.x + Math.cos(a) * WEITE, held.y + Math.sin(a) * WEITE];
    if (!istBoden(x, y)) continue;
    ort = [x, y];
    break;
  }
  zustand.portal = { level: karte.id, ort, zurueck: [held.x, held.y], t: 0 };
}

// Das Tor als Ausgang des betretenen Levels, siehe offeneAusgaenge in level.js
export function portalAusgaenge() {
  const p = zustand.portal;
  if (!p) return [];
  const daheim = LEVEL[SIEDLUNG].portal;
  if (karte.id === p.level) return [{ ort: p.ort, nach: SIEDLUNG, an: daheim.an, portal: true }];
  if (karte.id === SIEDLUNG) return [{ ort: daheim.ort, nach: p.level, an: p.zurueck, portal: true, schliesst: true }];
  return [];
}
