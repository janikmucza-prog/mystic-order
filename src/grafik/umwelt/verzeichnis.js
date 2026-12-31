// Anmeldung der Darstellung von Gefahren. Jede darf anbieten: boden(g, s, t) unter den Figuren, luft(g, s, t) darüber,
// dinge(s) zwischen den Figuren und licht(s) mit { hell (0 bis 1), kegel }. s ist ihr Stand in zustand.umwelt.
import { zustand } from '../../spiel/zustand.js';
import { gezeiten } from './gezeiten.js';
import { bruch } from './bruch.js';
import { gewitter } from './gewitter.js';
import { fallen } from './fallen.js';
import { leuchtfeuer } from './leuchtfeuer.js';
import { herzschlag } from './herzschlag.js';

const BILDER = { gezeiten, bruch, gewitter, fallen, leuchtfeuer, herzschlag };
const aktive = () => Object.entries(zustand.umwelt).map(([name, s]) => [BILDER[name], s]);

export function zeichneUmwelt(lage, g, t) {
  for (const [b, s] of aktive()) b[lage]?.(g, s, t);
}

export const umweltDinge = () => aktive().flatMap(([b, s]) => b.dinge?.(s) ?? []);

export function umweltLicht() {
  const alle = aktive().map(([b, s]) => b.licht?.(s) ?? {});
  return { hell: Math.max(0, ...alle.map((l) => l.hell || 0)), kegel: alle.flatMap((l) => l.kegel || []) };
}
