// Was eine Weile am Boden oder um den Helden wirkt, und was erst nach einem Augenblick geschieht.
import { zustand } from './zustand.js';
import { imUmkreis } from './ziele.js';

const ENDE = 'ende'; // gibt tu das zurück, vergeht die Zone sofort

// z: { x, y, bild (grafik/zonen.js), r, dauer, takt, tu(gegner, zone), folgt (Figur, der sie nachzieht) }
export const lege = (z) => zustand.zonen.push({ ...z, rest: z.dauer, bis: z.takt });

export const spaeter = (sekunden, tu) => zustand.spaeter.push({ rest: sekunden, tu });

export function rechneZonen(dt) {
  for (const z of [...zustand.zonen]) {
    if (z.folgt) Object.assign(z, { x: z.folgt.x, y: z.folgt.y });
    z.rest -= dt;
    z.bis -= dt;
    let vorbei = z.rest <= 0;
    if (z.bis <= 0) {
      z.bis += z.takt;
      if (z.tu(imUmkreis(z, z.r), z) === ENDE) vorbei = true;
    }
    if (vorbei) zustand.zonen = zustand.zonen.filter((o) => o !== z);
  }
  for (const s of [...zustand.spaeter]) {
    if ((s.rest -= dt) > 0) continue;
    zustand.spaeter = zustand.spaeter.filter((o) => o !== s);
    s.tu();
  }
}
