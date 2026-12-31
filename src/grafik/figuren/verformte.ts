// Vom Leid der Mutter Lauge verformt: Solekriecher (Schwärmer) und Krustenträger (Brecher).
import type { Bauplan } from './geruest';
import { T, mat, glut, kugel, quader, zylinder, kegel, ring, dreh, brocken, hand, type Teil } from './werkzeug';

const salz = mat(0xd6d0bc, 0, 0.6),
  salzD = mat(0x9a9686),
  leib = mat(0x56665a, 0, 0.6),
  leibD = mat(0x333f39);
const bleich = mat(0x8a9a8c, 0, 0.55),
  lumpen = mat(0x3b342a),
  eisen = mat(0x4a3a2e, 0.6, 0.6),
  dunkel = mat(0x0b1518);
const auge = glut(0xd8f0e8);

function kristalle(p: Teil, anzahl: number, weite: number, hoehe: number, groesse: number, hinten: number) {
  for (let k = 0; k < anzahl; k++) {
    const a = k * 2.4;
    const x = Math.cos(a) * weite * (0.4 + (k % 3) * 0.3);
    const y = hoehe + Math.sin(a) * weite;
    const c = kegel(groesse * 0.42, groesse * (1.6 + (k % 3) * 0.6), k % 3 ? salz : salzD, x, y, -hinten, p);
    c.rotation.set(-1 - (k % 4) * 0.2, 0, -x * 2);
  }
}

function rumpf(brust: Teil, k: number) {
  dreh(
    [
      [0, 0],
      [0.13 * k, 0],
      [0.15 * k, 0.12],
      [0.19 * k, 0.28],
      [0.27 * k, 0.48],
      [0.25 * k, 0.6],
      [0.14 * k, 0.7],
      [0, 0.71],
    ],
    leib,
    brust,
    0,
    0,
    0,
    1.08,
    0.74,
    24,
  );
  kugel(0.14 * k, bleich, 0, 0.22, 0.07 * k, brust, 1, 1.3, 0.65);
  ring(0.16 * k, 0.028, lumpen, 0.03, brust, 0.76);
  for (let n = -1; n < 2; n++) quader(0.12 * k, 0.22, 0.02, lumpen, n * 0.09 * k, -0.11, 0.13 * k, brust);
}

function kopf(h: Teil, k: number) {
  kugel(0.13 * k, leib, 0, 0, 0, h, 1.05, 0.85, 1.05);
  kugel(0.09 * k, bleich, 0, -0.07, 0.07 * k, h, 1.3, 0.7, 1);
  quader(0.14 * k, 0.03, 0.03, dunkel, 0, -0.065, 0.16 * k, h);
  for (const s of [-1, 1]) kugel(0.024 * k, auge, s * 0.055 * k, 0.02, 0.12 * k, h);
  kristalle(h, 5, 0.09 * k, 0.09, 0.075 * k, 0.02);
}

export const solekriecher: Bauplan = {
  masse: {
    huefte: 0.86,
    beinAbstand: 0.14,
    beinDicke: [0.085, 0.052],
    neigung: 0.85,
    kopf: [0.74, 0.13],
    schulter: 0.25,
    armLaenge: [0.4, 0.42],
    armDicke: [0.07, 0.055],
    armWinkel: 0.3,
    groesse: 0.72,
  },
  stoffe: { oberschenkel: leib, unterschenkel: leibD, oberarm: leib, unterarm: bleich },
  fuss(l) {
    kugel(0.08, leibD, 0, 0, 0.05, l[2], 1.1, 0.55, 1.7);
  },
  rumpf(brust) {
    rumpf(brust, 0.92);
    kristalle(brust, 12, 0.2, 0.42, 0.11, 0.2);
  },
  kopf: (h) => kopf(h, 1.05),
  arm(a) {
    hand(a[2], bleich, 0.08, salz);
  },
  waffe() {},
};

export const krustentraeger: Bauplan = {
  masse: {
    huefte: 0.9,
    beinAbstand: 0.2,
    beinDicke: [0.14, 0.11],
    neigung: 0.3,
    kopf: [0.7, 0.24],
    schulter: 0.46,
    armLaenge: [0.4, 0.4],
    armDicke: [0.14, 0.12],
    armWinkel: 0.36,
    groesse: 1.1,
  },
  stoffe: { oberschenkel: lumpen, unterschenkel: leibD, oberarm: leib, unterarm: leib },
  fuss(l) {
    kugel(0.14, leibD, 0, 0.01, 0.06, l[2], 1, 0.6, 1.5);
    brocken(0.09, salzD, 0, -0.1, 0.03, l[1]);
  },
  rumpf(brust) {
    rumpf(brust, 1.5);
    for (let n = 0; n < 11; n++) {
      const x = ((n % 4) - 1.5) * 0.19 + (n % 2) * 0.05;
      const p = brocken(0.13 + (n % 3) * 0.035, n % 3 ? salz : salzD, x, 0.34 + ((n / 4) | 0) * 0.17, -0.27, brust);
      p.rotation.set(n, n * 2, n * 3);
    }
    kristalle(brust, 7, 0.28, 0.72, 0.13, 0.28);
  },
  kopf: (h) => kopf(h, 1.15),
  arm(a, s) {
    hand(a[2], leib, 0.13, salz);
    brocken(0.17, salz, s * 0.05, 0.02, -0.03, a[0]);
  },
  // Ein Anker als Keule
  waffe(w) {
    zylinder(0.042, 0.05, 0.82, eisen, 0, 0.24, 0, w);
    quader(0.46, 0.07, 0.07, eisen, 0, 0.5, 0, w);
    const bogen = new T.Mesh(new T.TorusGeometry(0.26, 0.045, 6, 20, Math.PI), eisen);
    bogen.position.set(0, 0.64, 0);
    bogen.rotation.z = Math.PI;
    w.add(bogen);
    for (const s of [-1, 1]) kegel(0.07, 0.17, eisen, s * 0.26, 0.71, 0, w);
    brocken(0.1, salzD, 0.06, 0.42, 0.05, w);
  },
};
