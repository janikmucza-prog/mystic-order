// Nahtlose Geländetexturen aus Rauschen, einmal beim Start berechnet.
import { streu } from '../core/mathe';
import { backe } from './leinwand';

function wertRauschen(x: number, y: number, p: number): number {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = x - i,
    v = y - j;
  const a = u * u * (3 - 2 * u),
    b = v * v * (3 - 2 * v);
  const h = (m: number, n: number) => streu((((m % p) + p) % p) + 0.5, (((n % p) + p) % p) + 0.5);
  return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b;
}

const fbm = (x: number, y: number, p: number) =>
  wertRauschen(x, y, p) * 0.5 + wertRauschen(x * 2, y * 2, p * 2) * 0.27 + wertRauschen(x * 4, y * 4, p * 4) * 0.23;

interface Art {
  farbe: [number, number, number];
  relief: number;
  flecken: number;
  risse?: number; // Zellen je Kante, für Salzplatten
}

// Abstand zur nächsten Zellgrenze (Voronoi), ergibt Risse.
function zellrand(u: number, v: number, n: number): number {
  const i = Math.floor(u),
    j = Math.floor(v);
  let d1 = 9,
    d2 = 9;
  for (let b = -1; b < 2; b++)
    for (let a = -1; a < 2; a++) {
      const m = (((i + a) % n) + n) % n,
        o = (((j + b) % n) + n) % n;
      const d = Math.hypot(i + a + 0.15 + streu(m, o) * 0.7 - u, j + b + 0.15 + streu(o, m + 7) * 0.7 - v);
      if (d < d1) [d1, d2] = [d, d1];
      else if (d < d2) d2 = d;
    }
  return d2 - d1;
}

export function textur(groesse: number, art: Art): HTMLCanvasElement {
  const S = groesse;
  const hoehe = new Float32Array(S * S);
  const riss = new Float32Array(S * S).fill(1);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const n = y * S + x;
      if (art.risse) {
        const wx = (fbm((x / S) * 8, (y / S) * 8, 8) - 0.5) * 0.5;
        riss[n] = Math.min(1, zellrand((x / S) * art.risse + wx, (y / S) * art.risse + wx, art.risse) / 0.14);
      }
      hoehe[n] = fbm((x / S) * 16, (y / S) * 16, 16) * 1.2 + fbm((x / S) * 64, (y / S) * 64, 64) * 0.4 + riss[n] * 0.5;
    }
  return backe(
    S,
    S,
    (g) => {
      const bild = g.createImageData(S, S);
      for (let y = 0; y < S; y++)
        for (let x = 0; x < S; x++) {
          const n = y * S + x;
          const licht =
            1 +
            (hoehe[y * S + ((x + S - 1) % S)] -
              hoehe[y * S + ((x + 1) % S)] +
              hoehe[((y + S - 1) % S) * S + x] -
              hoehe[((y + 1) % S) * S + x]) *
              art.relief;
          const fleckig = 1 + (fbm((x / S) * 5, (y / S) * 5, 5) - 0.5) * art.flecken;
          const f = Math.max(0.3, licht) * fleckig * (0.5 + riss[n] * 0.5);
          for (let c = 0; c < 3; c++) bild.data[n * 4 + c] = art.farbe[c] * f;
          bild.data[n * 4 + 3] = 255;
        }
      g.putImageData(bild, 0, 0);
    },
    1,
  );
}

// Salzmarsch: Graugrün und Weiß, nie reines Schwarz oder Weiß.
export const TEXTUREN = [
  textur(384, { farbe: [20, 41, 46], relief: 0.5, flecken: 0.5 }), // Wasser
  textur(512, { farbe: [72, 86, 66], relief: 1.5, flecken: 1.1 }), // Wiese
  textur(512, { farbe: [78, 68, 52], relief: 1.1, flecken: 0.8 }), // Schlamm
  textur(512, { farbe: [176, 172, 156], relief: 0.8, flecken: 0.5, risse: 7 }), // Salz
  textur(256, { farbe: [88, 68, 48], relief: 1.3, flecken: 0.9 }), // Steg
];
