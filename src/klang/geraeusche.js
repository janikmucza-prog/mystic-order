// Geräusche des Helden, seiner Zauber und der Beute. Jedes Geräusch: (k, angabe). Neues Geräusch: hier eintragen, in klang/anschluss.js auslösen.
import { rausche, toene } from './synth.js';

const luft = (k, von, nach, dauer, laut) => rausche(k, { von, nach, q: 1.6, dauer, laut, anstieg: dauer * 0.55 });

function glocke(k, hoehe, laut, dauer) {
  [1, 2.01, 2.76, 4.1].forEach((f, n) =>
    toene(k, { von: hoehe * f, dauer: dauer / (n * 0.6 + 1), laut: laut / (n + 1), anstieg: 0.006 }),
  );
}

const flirren = (k, von, nach, dauer = 0.6) => {
  rausche(k, { von, nach, q: 3, dauer, laut: 0.4, anstieg: 0.05 });
  toene(k, { von: von / 3, nach: nach / 3, dauer, laut: 0.1, anstieg: 0.06, beben: [9, 0.04] });
};

export const GERAEUSCHE = {
  schwung: (k) => luft(k, 480, 1900, 0.2, 0.42),
  getroffen(k, wucht) {
    toene(k, { welle: 'triangle', von: 240, nach: 80, dauer: 0.16, laut: 0.4 + wucht * 0.4 });
    rausche(k, { von: 800, nach: 300, q: 1.5, dauer: 0.1, laut: 0.35 });
  },
  tod(k) {
    toene(k, { welle: 'triangle', von: 190, nach: 48, dauer: 1.6, laut: 0.7, anstieg: 0.02 });
    glocke(k, 184, 0.3, 3);
  },
  // Helles Klimpern: mehrere Münzen kurz nacheinander
  gold(k) {
    for (let n = 0; n < 4; n++) {
      const von = 2300 + Math.random() * 1500;
      toene(k, { welle: 'triangle', von, dauer: 0.13, laut: 0.12, spaeter: n * 0.042, anstieg: 0.001 });
      toene(k, { von: von * 1.52, dauer: 0.08, laut: 0.05, spaeter: n * 0.042, anstieg: 0.001 });
    }
  },
  // Deckel knarrt auf, dann klimpert es
  schatz(k) {
    for (let n = 0; n < 5; n++) rausche(k, { von: 330 + n * 60, q: 9, dauer: 0.07, laut: 0.5, spaeter: n * 0.075 });
    rausche(k, { von: 260, nach: 90, q: 1, dauer: 0.16, laut: 0.7, spaeter: 0.42 });
    [980, 1310, 1760].forEach((von, n) =>
      toene(k, { welle: 'triangle', von, dauer: 0.3, laut: 0.07, spaeter: 0.5 + n * 0.09 }),
    );
  },
  fund(k) {
    rausche(k, { von: 1100, nach: 500, q: 2, dauer: 0.08, laut: 0.35 });
    toene(k, { welle: 'triangle', von: 1250, dauer: 0.16, laut: 0.07, spaeter: 0.03 });
  },
  // Etwas fällt zu Boden. q: Seltenheit. Man soll am Klang hören, ob sich das Hinschauen lohnt
  beute(k, q) {
    rausche(k, { von: 700, nach: 260, q: 1.4, dauer: 0.09, laut: q ? 0.3 : 0.6 });
    if (!q) return toene(k, { welle: 'triangle', von: 310, nach: 210, dauer: 0.1, laut: 0.25 });
    if (q === 1) return [1480, 2220].forEach((f, n) => glocke({ ...k, t: k.t + n * 0.07 }, f, 0.1, 0.5));
    if (q === 2) return [988, 1319, 1976].forEach((f, n) => glocke({ ...k, t: k.t + n * 0.09 }, f, 0.13, 1.1));
    // Einzigartig: ein tiefer Glockenschlag, darüber steigt ein heller Akkord auf
    glocke(k, 220, 0.4, 2);
    [659, 880, 1109, 1760].forEach((f, n) => glocke({ ...k, t: k.t + 0.14 + n * 0.11 }, f, 0.13, 1.7));
  },
  // Glieder rasseln immer schneller, darunter steigt ein Ton. dauer: so lange zieht die Kette
  kette(k, dauer) {
    for (let n = 0; n < 11; n++) {
      const spaeter = dauer * (1 - (1 - n / 11) ** 1.6);
      rausche(k, { von: 2100 + Math.random() * 1700, q: 7, dauer: 0.05, laut: 0.5, spaeter });
    }
    toene(k, { welle: 'triangle', von: 150, nach: 430, dauer, laut: 0.16, anstieg: dauer * 0.6, beben: [7, 0.02] });
  },
  // Das Schloss fällt zu, das Gefäß klingt nach
  gebunden(k) {
    rausche(k, { von: 1500, nach: 420, q: 2, dauer: 0.12, laut: 0.7 });
    glocke(k, 174, 0.35, 3);
    glocke({ ...k, t: k.t + 0.05 }, 261, 0.14, 2.4);
  },
  losgerissen(k) {
    for (let n = 0; n < 6; n++) rausche(k, { von: 3400 - n * 300, q: 5, dauer: 0.09, laut: 0.6, spaeter: n * 0.035 });
    toene(k, { welle: 'sawtooth', von: 210, nach: 70, dauer: 0.8, laut: 0.35, beben: [17, 0.08] });
  },
  befreit(k) {
    [392, 494, 587, 784].forEach((f, n) => glocke({ ...k, t: k.t + n * 0.18 }, f, 0.09, 2.6));
    rausche(k, { von: 900, nach: 3800, q: 1.4, dauer: 1.6, laut: 0.12, anstieg: 0.8 });
  },
  trank(k) {
    for (let n = 0; n < 4; n++)
      toene(k, { von: 210 + n * 25, nach: 460 + n * 40, dauer: 0.08, laut: 0.3, spaeter: n * 0.1, anstieg: 0.015 });
  },
  // Drei steigende Glocken, dann ein voller Akkord mit einem Rauschen von Licht
  stufe(k) {
    [1, 1.25, 1.5].forEach((f, n) => glocke({ ...k, t: k.t + n * 0.13 }, 262 * f, 0.11, 1.4));
    [2, 2.5, 3].forEach((f) => glocke({ ...k, t: k.t + 0.42 }, 262 * f, 0.09, 2.6));
    rausche(k, { von: 1200, nach: 5200, q: 1.2, dauer: 1.1, laut: 0.12, anstieg: 0.4, spaeter: 0.3 });
  },
  // Ein tiefer Schlag und ein ernster Dreiklang. ende: der Sieg über einen Endgegner klingt länger nach
  sieg(k, ende) {
    toene(k, { welle: 'triangle', von: 130, nach: 65, dauer: 0.7, laut: 0.6 });
    [196, 233, 294, 392].forEach((f, n) => glocke({ ...k, t: k.t + 0.12 + n * 0.12 }, f, 0.13, ende ? 4 : 2.2));
  },
  portal: (k) => flirren(k, 300, 1500, 1.3),
  schritt(k, holz) {
    if (holz) toene(k, { von: 250 + Math.random() * 50, nach: 120, dauer: 0.07, laut: 0.16 });
    rausche(k, { filter: 'lowpass', von: holz ? 900 : 520, nach: 180, dauer: 0.08, laut: holz ? 0.1 : 0.17 });
  },
  // Geschosse des Helden
  bolzen(k) {
    toene(k, { welle: 'triangle', von: 210, nach: 95, dauer: 0.12, laut: 0.35, anstieg: 0.002 });
    luft(k, 2600, 900, 0.16, 0.3);
  },
  wasser: (k) => luft(k, 700, 2100, 0.24, 0.4),
  dampf: (k) => luft(k, 3800, 1700, 0.42, 0.34),
  scherbe(k) {
    for (let n = 0; n < 3; n++)
      toene(k, { von: 2600 + Math.random() * 1900, dauer: 0.1, laut: 0.07, spaeter: n * 0.02, anstieg: 0.001 });
    luft(k, 1800, 3400, 0.14, 0.22);
  },
  funke(k) {
    toene(k, {
      welle: 'sawtooth',
      von: 1500,
      nach: 240,
      dauer: 0.13,
      laut: 0.12,
      beben: [70, 0.35],
      formant: { von: 2400, nach: 900, q: 1 },
    });
    rausche(k, { von: 4200, q: 2, dauer: 0.07, laut: 0.24, anstieg: 0.001 });
  },
  schwarm: (k) =>
    toene(k, {
      welle: 'sawtooth',
      von: 205,
      nach: 255,
      dauer: 0.34,
      laut: 0.24,
      anstieg: 0.05,
      beben: [31, 0.14],
      formant: { von: 1300, nach: 900, q: 1.4 },
    }),
  larve: (k) => rausche(k, { von: 500, nach: 1300, q: 6, dauer: 0.16, laut: 0.4 }),
  // Zauber, benannt nach ihrem Bild in grafik/effekte.js
  klang: (k) => glocke(k, 220, 0.34, 2.4),
  feuer: (k) => rausche(k, { filter: 'lowpass', von: 300, nach: 1500, dauer: 0.7, laut: 0.6, anstieg: 0.08 }),
  glut: (k) => rausche(k, { filter: 'lowpass', von: 260, nach: 1100, dauer: 0.55, laut: 0.5, anstieg: 0.06 }),
  frost: (k) => flirren(k, 5200, 1900, 0.6),
  welle: (k) => rausche(k, { von: 380, nach: 1500, q: 0.8, dauer: 0.6, laut: 0.45, anstieg: 0.16 }),
  ranke: (k) => rausche(k, { von: 700, nach: 260, q: 4, dauer: 0.4, laut: 0.45, anstieg: 0.03 }),
  panzer: (k) => glocke(k, 330, 0.14, 0.7),
  spiegel: (k) => glocke(k, 990, 0.1, 1.1),
  schwere: (k) => toene(k, { welle: 'triangle', von: 240, nach: 52, dauer: 0.7, laut: 0.7, anstieg: 0.02 }),
  omen: (k) => flirren(k, 900, 260, 1),
  ring: (k) => luft(k, 420, 1500, 0.22, 0.4),
  wucht: (k) => {
    toene(k, { welle: 'triangle', von: 130, nach: 38, dauer: 0.45, laut: 0.8, anstieg: 0.004 });
    rausche(k, { filter: 'lowpass', von: 900, nach: 160, dauer: 0.4, laut: 0.6, anstieg: 0.004 });
  },
  feuerstoss: (k) => rausche(k, { filter: 'lowpass', von: 1800, nach: 260, dauer: 0.45, laut: 0.7, anstieg: 0.01 }),
  blut: (k) => rausche(k, { von: 900, nach: 300, q: 2, dauer: 0.16, laut: 0.4, anstieg: 0.01 }),
  gift: (k) => {
    for (const s of [0, 0.09, 0.2])
      toene({ ...k, t: k.t + s }, { von: 190 + s * 500, nach: 420, dauer: 0.12, laut: 0.4 });
    rausche(k, { von: 1500, nach: 600, q: 1.5, dauer: 0.5, laut: 0.25, anstieg: 0.08 });
  },
  scherben: (k) => {
    for (const s of [0, 0.04, 0.1, 0.17]) glocke({ ...k, t: k.t + s }, 1500 + s * 5200, 0.1, 0.4);
  },
  bruch: (k) => {
    glocke(k, 1250, 0.14, 0.6);
    rausche(k, { von: 3200, nach: 900, q: 1, dauer: 0.22, laut: 0.4, anstieg: 0.004 });
  },
  blitz: (k) => {
    rausche(k, { von: 5200, nach: 700, q: 0.8, dauer: 0.3, laut: 0.6, anstieg: 0.004 });
    toene(k, { welle: 'sawtooth', von: 900, nach: 70, dauer: 0.22, laut: 0.2, anstieg: 0.004 });
  },
  stein: (k) => rausche(k, { filter: 'lowpass', von: 700, nach: 220, dauer: 0.3, laut: 0.5, anstieg: 0.04 }),
};
