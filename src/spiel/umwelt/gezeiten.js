// Gezeiten: Wasser steigt und fällt in den Senken. Wer darin steht, kommt kaum voran und verliert langsam Leben.
import { imRaum } from '../grundriss.js';

const EBBE = 9;
const STEIGT = 3;
const FLUT = 7;
const DAUER = EBBE + STEIGT + FLUT + STEIGT;

const pegelBei = (t) =>
  t < EBBE ? 0 : t < EBBE + STEIGT ? (t - EBBE) / STEIGT : t < DAUER - STEIGT ? 1 : (DAUER - t) / STEIGT;

export const gezeiten = {
  beginne: (karte) => ({ t: 0, pegel: 0, senken: karte.senken }),
  rechne(s, k) {
    s.t = (s.t + k.dt) % DAUER;
    s.pegel = pegelBei(s.t);
    if (wasserBei(s, k.held.x, k.held.y) < 0.5) return;
    k.held.langsam = Math.max(k.held.langsam, 0.15);
    k.verletze(1.5 * k.dt);
  },
};

// Wassertiefe an einem Ort, 0 bis 1
export const wasserBei = (s, x, y) => (s && s.senken.some((r) => imRaum(x, y, r)) ? s.pegel : 0);
