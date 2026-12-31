// Stimmen der Gegner. Jede Stimme: (k, { hoch, tod }), hoch streckt die Tonhöhe, tod macht aus dem Laut einen Todesschrei.
import { rausche, toene } from './synth.js';

const lang = (tod, kurz, gestreckt) => (tod ? gestreckt : kurz);

export const STIMMEN = {
  knurren(k, { hoch, tod }) {
    const dauer = lang(tod, 0.36, 0.75);
    const formant = { von: 620 * hoch, nach: 260 * hoch, q: 2 };
    toene(k, {
      welle: 'sawtooth',
      von: 98 * hoch,
      nach: lang(tod, 82, 46) * hoch,
      dauer,
      laut: 0.6,
      anstieg: 0.04,
      beben: [27, 0.18],
      formant,
    });
    rausche(k, { von: 700 * hoch, nach: 300 * hoch, q: 1.2, dauer, laut: 0.18, anstieg: 0.05 });
  },
  quieken(k, { hoch, tod }) {
    const dauer = lang(tod, 0.14, 0.42);
    const formant = { von: 2200, nach: 1200, q: 1.5 };
    toene(k, {
      welle: 'sawtooth',
      von: 620 * hoch,
      nach: lang(tod, 860, 210) * hoch,
      dauer,
      laut: 0.34,
      anstieg: 0.015,
      beben: [38, 0.09],
      formant,
    });
  },
  klappern(k, { hoch, tod }) {
    const schlaege = lang(tod, 4, 11);
    for (let n = 0; n < schlaege; n++) {
      const spaeter = n * lang(tod, 0.045, 0.05 + n * 0.004) + Math.random() * 0.014;
      const von = (1300 + Math.random() * 1500 - lang(tod, 0, n * 60)) * hoch;
      rausche(k, { von, q: 11, dauer: 0.05, laut: 0.8 * (1 - n / (schlaege + 3)), spaeter, anstieg: 0.001 });
    }
    if (tod) rausche(k, { von: 900, nach: 260, q: 2, dauer: 0.6, laut: 0.16, anstieg: 0.05 });
  },
  gurgeln(k, { hoch, tod }) {
    const blasen = lang(tod, 5, 12);
    for (let n = 0; n < blasen; n++) {
      const von = (130 + Math.random() * 170) * hoch;
      toene(k, {
        von,
        nach: von * 2.1,
        dauer: 0.07,
        laut: 0.24,
        spaeter: n * 0.05 + Math.random() * 0.02,
        anstieg: 0.012,
      });
    }
    const formant = { von: 480 * hoch, nach: 240 * hoch, q: 3 };
    toene(k, {
      welle: 'sawtooth',
      von: 88 * hoch,
      nach: 56 * hoch,
      dauer: lang(tod, 0.32, 0.72),
      laut: 0.42,
      anstieg: 0.05,
      beben: [13, 0.12],
      formant,
    });
  },
  hauchen(k, { hoch, tod }) {
    const dauer = lang(tod, 0.5, 1.1);
    rausche(k, { von: 1300 * hoch, nach: 420 * hoch, q: 5, dauer, laut: 0.5, anstieg: dauer * 0.35 });
    toene(k, {
      von: 520 * hoch,
      nach: lang(tod, 430, 150) * hoch,
      dauer,
      laut: 0.12,
      anstieg: dauer * 0.3,
      beben: [6, 0.03],
    });
  },
  aechzen(k, { hoch, tod }) {
    const dauer = lang(tod, 0.32, 0.85);
    const stimme = {
      welle: 'sawtooth',
      von: 150 * hoch,
      nach: lang(tod, 118, 66) * hoch,
      dauer,
      anstieg: 0.035,
      beben: [7, 0.03],
    };
    toene(k, { ...stimme, laut: 0.55, formant: { von: 720 * hoch, nach: 420 * hoch, q: 5 } });
    toene(k, { ...stimme, laut: 0.24, formant: { von: 1150 * hoch, nach: 850 * hoch, q: 7 } });
  },
  grollen(k, { hoch, tod }) {
    const dauer = lang(tod, 0.6, 1.8);
    const formant = { filter: 'lowpass', von: 900 * hoch, nach: 260, q: 2 };
    const ton = { welle: 'sawtooth', von: 92 * hoch, nach: lang(tod, 70, 38) * hoch, beben: [19, 0.12] };
    toene(k, { ...ton, dauer, laut: 0.7, anstieg: 0.05, formant });
    rausche(k, { filter: 'lowpass', von: 420 * hoch, nach: 110, dauer, laut: 0.7, anstieg: 0.06 });
    if (tod)
      for (let n = 0; n < 6; n++)
        rausche(k, { von: 900 - n * 90, q: 3, dauer: 0.16, laut: 0.5, spaeter: 0.15 + n * 0.17 });
  },
};
