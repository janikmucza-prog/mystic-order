// Waagenschütze: Mensch des Salzkonvents. Leinenrobe, Waage am Gürtel, Salz in den Augenwinkeln.
import type { Bauplan } from './geruest';
import { mat, glut, kugel, quader, zylinder, kegel, ring, dreh, gelenk, hand } from './werkzeug';

const leinen = mat(0x9a9688),
  leinenD = mat(0x605e54),
  rost = mat(0x7a3f26),
  leder = mat(0x2a1a10);
const haut = mat(0x9a7a64),
  holz = mat(0x4a3018),
  eisen = mat(0x55514c, 0.65, 0.5),
  salz = mat(0xe3dcc8, 0, 0.5);

export const waagenschuetze: Bauplan = {
  masse: {
    huefte: 0.96,
    beinAbstand: 0.1,
    beinDicke: [0.07, 0.052],
    neigung: 0.04,
    kopf: [0.82, 0.02],
    schulter: 0.22,
    armLaenge: [0.33, 0.31],
    armDicke: [0.058, 0.046],
    armWinkel: 0.16,
    groesse: 1,
  },
  stoffe: { oberschenkel: leinenD, unterschenkel: leder, oberarm: leinen, unterarm: leinenD },
  fuss(l) {
    quader(0.11, 0.08, 0.19, leder, 0, 0, 0.04, l[2]);
  },
  rumpf(brust) {
    dreh(
      [
        [0, 0],
        [0.14, 0.02],
        [0.15, 0.2],
        [0.2, 0.46],
        [0.19, 0.58],
        [0.08, 0.68],
        [0, 0.69],
      ],
      leinen,
      brust,
      0,
      0,
      0,
      1,
      0.66,
      22,
    );
    dreh(
      [
        [0.27, -0.62],
        [0.2, -0.3],
        [0.145, 0.05],
      ],
      leinen,
      brust,
      0,
      0,
      0,
      0.95,
      0.75,
    );
    ring(0.15, 0.026, rost, 0.05, brust, 0.72);
    quader(0.09, 0.62, 0.03, rost, 0.0, 0.15, 0.135, brust);
    // Kleine Waage am Gürtel
    const w = gelenk(brust, 0.19, -0.02, 0.1);
    zylinder(0.006, 0.006, 0.18, eisen, 0, -0.08, 0, w);
    quader(0.2, 0.012, 0.012, eisen, 0, -0.04, 0, w);
    for (const s of [-1, 1]) zylinder(0.045, 0.02, 0.02, eisen, s * 0.095, -0.13, 0, w);
  },
  kopf(h) {
    kugel(0.108, haut, 0, 0, 0.01, h);
    kugel(0.13, leinenD, 0, 0.035, -0.025, h, 1.05, 1.1, 1.1);
    kegel(0.07, 0.16, leinenD, 0, 0.13, -0.11, h, -1.2);
    for (const s of [-1, 1]) {
      kugel(0.014, glut(0x0b1518), s * 0.038, 0.01, 0.112, h);
      for (let k = 0; k < 3; k++)
        kegel(0.011, 0.055, salz, s * (0.065 + k * 0.01), 0.02 - k * 0.02, 0.1, h, 0.8, -s * (1.1 + k * 0.3));
    }
  },
  arm(a) {
    hand(a[2], haut, 0.042);
    ring(0.05, 0.012, rost, -0.25, a[1]);
  },
  // Bolzenwerfer
  waffe(w) {
    quader(0.06, 0.52, 0.05, holz, 0, 0.16, 0, w);
    quader(0.46, 0.035, 0.035, eisen, 0, 0.36, 0, w);
    for (const s of [-1, 1]) quader(0.008, 0.3, 0.008, salz, s * 0.11, 0.24, 0, w).rotation.z = s * 0.75;
    kegel(0.025, 0.11, eisen, 0, 0.47, 0, w);
  },
  extras({ brust }) {
    zylinder(0.065, 0.05, 0.34, leder, -0.08, 0.34, -0.19, brust).rotation.z = 0.4;
    for (let k = 0; k < 4; k++) kegel(0.018, 0.1, salz, -0.2 + k * 0.025, 0.55, -0.19, brust, 0, 0.4);
  },
};
