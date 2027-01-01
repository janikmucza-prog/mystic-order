// Macht aus dem gemalten Bild einer Waffe oder eines Schilds einen Körper: Der Umriss wird aufgeblasen wie ein Kissen. Ein
// Stiel wird dabei von selbst rund, eine Klinge bleibt flach, weil sie höchstens so dick wird wie angegeben. Das Bild liegt
// auf beiden Seiten. x quer, y vom unteren zum oberen Ende (0 bis 1), z die Dicke.
import { normalen } from './rechnen.js';

const FEIN = 150; // Felder über die Länge
const RUNDEN = 90;

// Wie hoch sich das Kissen an jedem Feld wölbt, in Feldern. In der Mitte eines Streifens ist es seine halbe Breite
export function kissen(voll, nb, nh) {
  const h = new Float32Array(nb * nh);
  for (let n = 0; n < RUNDEN; n++)
    for (let k = 1; k < nh - 1; k++)
      for (let i = 1; i < nb - 1; i++) {
        const a = k * nb + i;
        if (voll[a]) h[a] += 1.86 * ((h[a - 1] + h[a + 1] + h[a - nb] + h[a + nb] + 1) / 4 - h[a]);
      }
  return h.map((w) => Math.sqrt(Math.max(0, 2 * w)));
}

function istGemalt({ data, width, height }, ort) {
  const [x, y] = ort.map(Math.round);
  return x >= 0 && y >= 0 && x < width && y < height && data[(y * width + x) * 4 + 3] > 120;
}

// Die Felder gleich neben dem Gemalten schließen die Naht zwischen Vorder- und Rückseite. Sie rücken genau an den Rand und
// nehmen die Farbe ihrer gemalten Nachbarn. Gibt ihren Platz im Raster zurück
function naht(voll, nb, i, k, da) {
  const nah = [];
  for (let b = k - 1; b <= k + 1; b++) for (let a = i - 1; a <= i + 1; a++) if (voll[b * nb + a]) nah.push([a, b]);
  if (voll[k * nb + i] || !nah.length) return { platz: [i, k], farbe: [i, k] };
  const farbe = [0, 1].map((s) => nah.reduce((w, n) => w + n[s], 0) / nah.length);
  let [innen, aussen] = [0, 1];
  for (let n = 0; n < 5; n++) {
    const w = (innen + aussen) / 2;
    if (da(farbe[0] + (i - farbe[0]) * w, farbe[1] + (k - farbe[1]) * w)) innen = w;
    else aussen = w;
  }
  return { platz: [farbe[0] + (i - farbe[0]) * innen, farbe[1] + (k - farbe[1]) * innen], farbe };
}

// form: { dick, woelbung, breit }, Längen als Anteil der ganzen Länge
export function relief({ punkte, l, r, o, u }, { dick, woelbung = 0, breit = 1 }) {
  const schritt = (u - o + 1) / FEIN;
  const [nb, nh] = [Math.ceil((r - l + 2) / schritt) + 3, FEIN + 3];
  const ort = (i, k) => [(l + r) / 2 + (i - (nb - 1) / 2) * schritt, u - (k - 1) * schritt];
  const da = (i, k) => istGemalt(punkte, ort(i, k));
  const voll = Uint8Array.from({ length: nb * nh }, (_, n) => da(n % nb, Math.floor(n / nb)));
  const hoch = kissen(voll, nb, nh);
  const orte = [];
  const uv = [];
  for (const s of [1, -1])
    for (let k = 0; k < nh; k++)
      for (let i = 0; i < nb; i++) {
        const { platz, farbe } = naht(voll, nb, i, k, da);
        const [x, y] = ort(...farbe);
        const [q, h] = [(platz[0] - (nb - 1) / 2) / FEIN, (platz[1] - 1) / FEIN];
        const bogen = woelbung * (1 - Math.min(1, (q * q) / 0.16 + (h - 0.5) ** 2 * 4));
        orte.push(q * breit, h, s * dick * Math.tanh(hoch[k * nb + i] / FEIN / dick) + bogen);
        uv.push(x / punkte.width, y / punkte.height);
      }
  const flaechen = netz(voll, nb, nh);
  return { orte: new Float32Array(orte), uv: new Float32Array(uv), flaechen, normalen: normalen(orte, flaechen) };
}

// Dreiecke überall dort, wo mindestens eine Ecke gemalt ist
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
