// Macht aus dem gemalten Bild einer Waffe oder eines Schilds einen Körper: Der Umriss wird zur Mitte hin dicker, das Bild
// liegt auf beiden Seiten. x quer, y vom unteren zum oberen Ende (0 bis 1), z die Dicke.
import { randabstand } from './bildpunkte.js';
import { normalen } from './rechnen.js';

const FEIN = 110; // Felder über die Länge

// Zwei gekreuzte Klingen: eine davon, geradegelegt. seite 1: Spitze oben rechts, -1: oben links
function klinge({ l, r, o, u }, seite) {
  const unten = [seite > 0 ? l : r, u];
  const oben = [seite > 0 ? r : l, o];
  const lang = Math.hypot(oben[0] - unten[0], oben[1] - unten[1]);
  return { unten, hoch: [(oben[0] - unten[0]) / lang, (oben[1] - unten[1]) / lang], lang, breit: lang * 0.16 };
}

const ganz = ({ l, r, o, u }) => ({ unten: [(l + r) / 2, u], hoch: [0, -1], lang: u - o + 1, breit: r - l + 2 });

// form: { dick, rund, woelbung } als Anteil der Länge, paar: 0 oder die Seite der Klinge
export function relief({ punkte, ...kasten }, { dick, rund = 1, woelbung = 0 }, paar = 0) {
  const { data, width, height } = punkte;
  const a = paar ? klinge(kasten, paar) : ganz(kasten);
  const schritt = a.lang / FEIN;
  const [nb, nh] = [Math.ceil(a.breit / schritt) + 3, FEIN + 3];
  const ort = (i, k) => {
    const [q, h] = [(i - (nb - 1) / 2) * schritt, (k - 1) * schritt];
    return [a.unten[0] - a.hoch[1] * q + a.hoch[0] * h, a.unten[1] + a.hoch[0] * q + a.hoch[1] * h];
  };
  const voll = new Uint8Array(nb * nh);
  for (let k = 0; k < nh; k++)
    for (let i = 0; i < nb; i++) {
      const [x, y] = ort(i, k).map(Math.round);
      if (x >= 0 && y >= 0 && x < width && y < height && data[(y * width + x) * 4 + 3] > 120) voll[k * nb + i] = 1;
    }
  const weit = randabstand(voll, nb, nh);
  const orte = [];
  const uv = [];
  for (const s of [1, -1])
    for (let k = 0; k < nh; k++)
      for (let i = 0; i < nb; i++) {
        const [x, y] = ort(i, k);
        const [q, h] = [(i - (nb - 1) / 2) / FEIN, (k - 1) / FEIN];
        const bogen = woelbung * (1 - Math.min(1, (q * q) / 0.16 + (h - 0.5) ** 2 * 4));
        orte.push(q, h, s * Math.min(dick, (weit[k * nb + i] / FEIN) * rund) + bogen);
        uv.push(x / width, y / height);
      }
  const flaechen = netz(voll, nb, nh);
  return { orte: new Float32Array(orte), uv: new Float32Array(uv), flaechen, normalen: normalen(orte, flaechen) };
}

// Dreiecke überall dort, wo mindestens eine Ecke gemalt ist. Den genauen Rand schneidet später die Deckung des Bildes
function netz(voll, nb, nh) {
  const aus = [];
  const hinten = nb * nh;
  for (let k = 0; k + 1 < nh; k++)
    for (let i = 0; i + 1 < nb; i++) {
      const [a, b, c, d] = [k * nb + i, k * nb + i + 1, (k + 1) * nb + i, (k + 1) * nb + i + 1];
      if (!(voll[a] || voll[b] || voll[c] || voll[d])) continue;
      aus.push(a, b, d, a, d, c);
      aus.push(...[a, d, b, a, c, d].map((e) => e + hinten));
    }
  return new Uint16Array(aus);
}
