// Was gebundene Wesen auf Befehl tun. Jede Tat: (d: das Wesen auf dem Feld, wurf: sein Schaden) => ob sie jemanden erreicht hat.
import { zustand } from './zustand.js';
import { schade } from './kampf.js';
import { segne } from './boni.js';
import { werte } from './werte.js';
import { freieSicht } from './wegsuche.js';
import { abstand } from '../kern/mathe.js';
import { melde } from '../kern/ereignisse.js';

const um = (d, r) =>
  zustand.gegner.filter((m) => abstand(m, d) < r && freieSicht(d, m)).sort((a, b) => abstand(a, d) - abstand(b, d));

function effekt(k, { x, y }) {
  zustand.effekte.push({ k, x, y, t: 0 });
  melde('zauber', k);
}

// Wendet tu auf alle in Reichweite an, wenn es welche gibt
const anAlle = (d, r, k, tu) => {
  const alle = um(d, r);
  if (!alle.length) return false;
  effekt(k, d);
  alle.forEach(tu);
  return true;
};

export const TUE = {
  sprung(d, wurf) {
    const [m] = um(d, 6);
    if (!m) return false;
    Object.assign(d, { x: d.x + (m.x - d.x) * 0.8, y: d.y + (m.y - d.y) * 0.8 });
    effekt('staub', d);
    m.fest = Math.max(m.fest, 1);
    schade(m, wurf() * 3);
    return true;
  },
  stampfen: (d, wurf) =>
    anAlle(d, 2.8, 'wucht', (m) => {
      m.fest = Math.max(m.fest, 1.4);
      schade(m, wurf() * 1.6);
    }),
  glut(d, wurf) {
    const ziele = um(d, 6).slice(0, 3);
    for (const ziel of ziele)
      zustand.geschosse.push({ x: d.x, y: d.y, ziel, art: 'glut', menge: wurf() * 1.7, winkel: 0 });
    if (ziele.length) melde('schuss', 'glut');
    return ziele.length > 0;
  },
  netz: (d) => anAlle(d, 4.2, 'ring', (m) => (m.fest = Math.max(m.fest, 2.6))),
  klage: (d) => anAlle(d, 5, 'omen', (m) => Object.assign(m, { schwach: 6, schwachkraft: 0.5 })),
  panzer(d) {
    segne('wesen', 6, { schutz: 35 }, '#c9b06a');
    effekt('panzer', zustand.held);
    return !!d;
  },
  labsal(d) {
    zustand.leben = Math.min(werte().maxLeben, zustand.leben + werte().maxLeben * 0.3);
    effekt('blut', d);
    return true;
  },
};
