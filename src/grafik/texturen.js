// Steintexturen: gemalt, wenn bilder.js sie geladen hat, sonst einmal beim Start berechnet.
import { backe } from '../kern/leinwand.js';
import { bild } from './bilder.js';
import { rnd } from '../kern/mathe.js';

const vn = (x, y, p) => {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = x - i,
    v = y - j,
    a = u * u * (3 - 2 * u),
    b = v * v * (3 - 2 * v),
    h = (m, n) => rnd((((m % p) + p) % p) + 0.5, (((n % p) + p) % p) + 0.5);
  return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b;
};
const fbm = (x, y, p) =>
  vn(x, y, p) * 0.5 + vn(x * 2, y * 2, p * 2) * 0.25 + vn(x * 4, y * 4, p * 4) * 0.15 + vn(x * 8, y * 8, p * 8) * 0.1;
export function stoneTex(size, cx, cy, base, brick) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const x2 = cv.getContext('2d'),
    im = x2.createImageData(size, size),
    hm = new Float32Array(size * size),
    id = new Float32Array(size * size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const wx = (fbm((x / size) * 12, (y / size) * 12, 12) - 0.5) * 0.34,
        wy = (fbm((x / size) * 12 + 5, (y / size) * 12 + 9, 12) - 0.5) * 0.34;
      let u = (x / size) * cx + wx,
        v = (y / size) * cy + wy,
        d1 = 9,
        d2 = 9,
        k = 0;
      if (brick) {
        const row = Math.floor(v),
          o = u + rnd(((row % cy) + cy) % cy, 3.3),
          col = Math.floor(o),
          fu = o - col,
          fv = v - row,
          w = cx;
        d1 = 0;
        d2 = Math.min(Math.min(fu, 1 - fu) * 1.7, Math.min(fv, 1 - fv));
        k = rnd((((col % w) + w) % w) + 1.7, (((row % cy) + cy) % cy) + 0.3);
      } else {
        const i = Math.floor(u),
          j = Math.floor(v);
        for (let b = -1; b < 2; b++)
          for (let a = -1; a < 2; a++) {
            const m = (((i + a) % cx) + cx) % cx,
              n = (((j + b) % cy) + cy) % cy,
              dd = Math.hypot(i + a + 0.15 + rnd(m, n) * 0.7 - u, j + b + 0.15 + rnd(n, m + 7) * 0.7 - v);
            if (dd < d1) {
              d2 = d1;
              d1 = dd;
              k = rnd(m + 0.3, n + 0.9);
            } else if (dd < d2) d2 = dd;
          }
        d2 -= d1;
      }
      const edge = Math.min(1, Math.max(0, (d2 - 0.02) / 0.16));
      hm[y * size + x] =
        edge * (0.75 + k * 0.25) +
        fbm((x / size) * 24, (y / size) * 24, 24) * 0.55 +
        fbm((x / size) * 96, (y / size) * 96, 96) * 0.18;
      id[y * size + x] = edge < 0.12 ? -1 : k;
    }
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const n = y * size + x,
        l = hm[y * size + ((x + size - 1) % size)],
        r = hm[y * size + ((x + 1) % size)],
        t = hm[((y + size - 1) % size) * size + x],
        b = hm[((y + 1) % size) * size + x];
      const li = Math.max(0.25, 1 + (l - r + (t - b)) * 2.6),
        k = id[n],
        grime = 0.6 + fbm((x / size) * 5, (y / size) * 5, 5) * 0.8,
        sh = k < 0 ? 0.38 : 0.75 + k * 0.45,
        f = li * grime * sh,
        moss = Math.max(0, fbm((x / size) * 7 + 3, (y / size) * 7, 7) - 0.6) * 3;
      im.data[n * 4] = base[0] * f * (1 - moss * 0.35);
      im.data[n * 4 + 1] = base[1] * f * (1 - moss * 0.05);
      im.data[n * 4 + 2] = base[2] * f * (1 - moss * 0.4);
      im.data[n * 4 + 3] = 255;
    }
  x2.putImageData(im, 0, 0);
  return cv;
}
// Das gemalte Bild n-mal nebeneinander in eine Fläche dieser Größe
const gemalt = (name, groesse, n) =>
  bild(name) &&
  backe(
    groesse,
    groesse,
    (g) => {
      const s = groesse / n;
      for (let k = 0; k < n * n; k++) g.drawImage(bild(name), (k % n) * s, Math.floor(k / n) * s, s, s);
    },
    1,
  );
export const bodenTex = gemalt('boden-halle', 1024, 2) || stoneTex(768, 9, 9, [74, 66, 55]);
export const mauerTex = gemalt('mauer-halle', 512, 2) || stoneTex(512, 5, 9, [92, 82, 68], true);
