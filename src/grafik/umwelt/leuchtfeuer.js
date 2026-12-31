// Zeigt den kreisenden Strahl des Leuchtfeuers, und einen schwächeren in die Gegenrichtung.
import { OEFFNUNG } from '../../spiel/umwelt/leuchtfeuer.js';

export const leuchtfeuer = {
  licht: (s) => ({
    kegel: [{ x: s.mitte[0], y: s.mitte[1], winkel: s.winkel, oeffnung: OEFFNUNG, weite: 17, farbe: '255,225,160' }],
  }),
};
