// Einzelne Laute der Umgebung: Tropfen, fernes Stöhnen, Knarren. Jeder Laut: (k). Wo sie vorkommen, steht in klang/orte.js.
import { rausche, toene } from './synth.js';

const zwischen = (a, b) => a + Math.random() * (b - a);
// Wiederholt einen Laut leiser und später, wie von Wänden zurückgeworfen
const hall = (k, male, abstaende) =>
  [0, ...abstaende].forEach((spaeter, n) => male({ ...k, t: k.t + spaeter }, 0.45 ** n));

export const UMGEBUNG = {
  tropfen(k) {
    const von = zwischen(900, 1500);
    hall(
      k,
      (e, laut) => {
        toene(e, { von: von * 0.7, nach: von * 1.35, dauer: 0.07, laut: 0.3 * laut, anstieg: 0.003 });
        toene(e, { von: von * 1.9, dauer: 0.12, laut: 0.06 * laut, spaeter: 0.03 });
      },
      [0.17, 0.36, 0.6],
    );
  },
  // Weit weg: dumpf, langsam, die Höhe fällt
  stoehnen(k) {
    const von = zwischen(150, 200);
    const dauer = zwischen(1.9, 2.8);
    for (const [teil, laut] of [
      [1, 0.3],
      [1.01, 0.22],
      [1.5, 0.08],
    ])
      toene(k, {
        welle: 'sawtooth',
        von: von * teil,
        nach: von * teil * 0.66,
        dauer,
        laut,
        anstieg: dauer * 0.4,
        beben: [4.2, 0.025],
        formant: { von: 520, nach: 300, q: 3 },
      });
    rausche(k, { von: 480, nach: 260, q: 2.5, dauer, laut: 0.16, anstieg: dauer * 0.45 });
  },
  // Zug durch einen Spalt
  windstoss(k) {
    const dauer = zwischen(2.2, 3.4);
    rausche(k, { von: 320, nach: 620, q: 5, dauer, laut: 0.5, anstieg: dauer * 0.5 });
    rausche(k, { von: 760, nach: 1050, q: 9, dauer, laut: 0.16, anstieg: dauer * 0.55 });
  },
  geroell(k) {
    for (let n = 0; n < 7; n++)
      rausche(k, {
        von: zwischen(500, 1500),
        q: 4,
        dauer: 0.05,
        laut: 0.5 * (1 - n * 0.1),
        spaeter: n * zwischen(0.06, 0.13),
      });
  },
  // Wasser schlägt an die Pfähle
  plaetschern(k) {
    for (let n = 0; n < 4; n++) {
      const spaeter = n * zwischen(0.12, 0.24);
      rausche(k, { von: zwischen(420, 700), nach: 900, q: 1.6, dauer: 0.3, laut: 0.35, anstieg: 0.09, spaeter });
      const von = zwischen(330, 520);
      toene(k, { von, nach: von * 1.7, dauer: 0.08, laut: 0.12, anstieg: 0.01, spaeter: spaeter + 0.05 });
    }
  },
  knarren(k) {
    const n = Math.round(zwischen(9, 15));
    for (let i = 0; i < n; i++)
      toene(k, {
        welle: 'sawtooth',
        von: zwischen(115, 135) + i * 3,
        dauer: 0.045,
        laut: 0.4,
        spaeter: i * (0.075 - i * 0.002),
        formant: { von: 880, q: 5 },
      });
  },
  unke(k) {
    const von = zwischen(410, 470);
    for (let n = 0; n < 3; n++)
      toene(k, { von, nach: von * 0.96, dauer: 0.3, laut: 0.2, anstieg: 0.05, spaeter: n * 0.75 });
  },
  grille(k) {
    for (let n = 0; n < 9; n++)
      toene(k, { von: 3900, dauer: 0.035, laut: 0.1, anstieg: 0.008, spaeter: n * 0.055 + (n % 3 === 0 ? 0 : 0.01) });
  },
  blubbern(k) {
    for (let n = 0; n < 5; n++) {
      const von = zwischen(170, 330);
      toene(k, { von, nach: von * 2.1, dauer: 0.1, laut: 0.35, anstieg: 0.02, spaeter: n * zwischen(0.1, 0.22) });
    }
  },
  knistern(k) {
    for (let n = 0; n < 8; n++)
      rausche(k, { von: zwischen(2400, 5200), q: 7, dauer: 0.02, laut: 0.4, spaeter: zwischen(0, 0.8) });
  },
  // Ferner Donner oder ein Beben tief im Fels
  grollen(k) {
    const dauer = zwischen(2.2, 3.2);
    rausche(k, { filter: 'lowpass', von: 420, nach: 160, q: 0.7, dauer, laut: 0.8, anstieg: 0.5 });
    rausche(k, { von: 260, nach: 200, q: 2, dauer: dauer * 0.7, laut: 0.5, anstieg: 0.3, spaeter: 0.5 });
  },
  ast(k) {
    rausche(k, { von: 1500, nach: 700, q: 3, dauer: 0.05, laut: 0.7 });
    rausche(k, { von: 1100, q: 4, dauer: 0.04, laut: 0.4, spaeter: 0.09 });
  },
  herz(k) {
    for (const [spaeter, laut] of [
      [0, 0.7],
      [0.26, 0.45],
    ])
      toene(k, { welle: 'triangle', von: 118, nach: 62, dauer: 0.24, laut, anstieg: 0.015, spaeter });
  },
};
