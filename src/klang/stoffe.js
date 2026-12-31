// Wie es klingt, wenn eine Waffe trifft: je Stoff aus daten/stoffe.js ein Klang (k, wucht von 0 bis 1).
import { rausche, toene } from './synth.js';

// Der dumpfe Schlag, der unter jedem Treffer liegt
const wumms = (k, wucht, von = 160) => {
  toene(k, {
    welle: 'triangle',
    von: von * 1.7,
    nach: von * 0.5,
    dauer: 0.13 + wucht * 0.08,
    laut: 0.5 + wucht * 0.35,
  });
  rausche(k, { filter: 'lowpass', von: 900, nach: 200, dauer: 0.07, laut: 0.45 });
};

export const TREFFER = {
  fleisch(k, wucht) {
    wumms(k, wucht);
    // Das Schmatzen: feuchtes Rauschen, das nach unten wegrutscht
    rausche(k, { von: 1500, nach: 380, q: 2.5, dauer: 0.12, laut: 0.5, spaeter: 0.012 });
    rausche(k, { von: 700, nach: 1300, q: 5, dauer: 0.07, laut: 0.3, spaeter: 0.06 });
  },
  knochen(k, wucht) {
    wumms(k, wucht * 0.6, 190);
    for (const [spaeter, von] of [
      [0, 2100],
      [0.022, 1500],
      [0.05, 2600],
    ])
      rausche(k, { von, q: 9, dauer: 0.045, laut: 0.75, spaeter, anstieg: 0.001 });
  },
  stein(k, wucht) {
    wumms(k, 1, 110);
    rausche(k, { von: 2600, nach: 700, q: 1.5, dauer: 0.1, laut: 0.45, anstieg: 0.001 });
    rausche(k, { von: 420, q: 3, dauer: 0.22, laut: 0.35 * (0.5 + wucht), spaeter: 0.04 });
  },
  salz(k, wucht) {
    wumms(k, wucht, 130);
    for (let n = 0; n < 5; n++)
      rausche(k, { von: 3600 + n * 500, q: 6, dauer: 0.035, laut: 0.4, spaeter: n * 0.018, anstieg: 0.001 });
  },
  schlick(k, wucht) {
    wumms(k, wucht, 120);
    rausche(k, { von: 420, nach: 1100, q: 7, dauer: 0.16, laut: 0.6, spaeter: 0.01 });
    toene(k, { von: 180, nach: 420, dauer: 0.1, laut: 0.14, spaeter: 0.05 });
  },
  geist(k) {
    toene(k, { von: 880, nach: 330, dauer: 0.24, laut: 0.16, beben: [17, 0.03] });
    rausche(k, { von: 1900, nach: 600, q: 4, dauer: 0.22, laut: 0.32, anstieg: 0.02 });
  },
};
