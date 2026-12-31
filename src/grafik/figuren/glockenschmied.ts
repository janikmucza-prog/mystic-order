// Glockenschmied: breit, schwer, vorgebeugt. Lederschürze, Bronzeplatten, gesprungene Glocke am Rücken.
import type { Bauplan } from './geruest';
import { T, mat, glut, kugel, quader, zylinder, kegel, ring, dreh, brocken, gelenk, hand } from './werkzeug';

const bronze = mat(0x80603a, 0.7, 0.45),
  bronzeD = mat(0x4e3a20, 0.7, 0.55),
  kupfer = mat(0x4f6b62, 0.6, 0.5);
const leder = mat(0x4a2e1a),
  lederD = mat(0x22150c),
  haut = mat(0xb4866a),
  russ = mat(0x4a3830);
const hose = mat(0x3a3630),
  bart = mat(0x6a3a1e),
  eisen = mat(0x4a4744, 0.65, 0.5),
  knochen = mat(0xc9c0a8);

export const glockenschmied: Bauplan = {
  masse: {
    huefte: 0.9,
    beinAbstand: 0.17,
    beinDicke: [0.115, 0.09],
    neigung: 0.2,
    kopf: [0.75, 0.12],
    schulter: 0.37,
    armLaenge: [0.34, 0.32],
    armDicke: [0.105, 0.09],
    armWinkel: 0.27,
    groesse: 1.04,
  },
  stoffe: { oberschenkel: hose, unterschenkel: leder, oberarm: haut, unterarm: russ },
  fuss(l) {
    quader(0.19, 0.13, 0.27, lederD, 0, 0.01, 0.05, l[2]);
    quader(0.2, 0.05, 0.1, eisen, 0, -0.02, 0.17, l[2]);
    ring(0.1, 0.022, bronzeD, -0.12, l[1]);
  },
  rumpf(brust) {
    dreh(
      [
        [0, 0],
        [0.2, 0],
        [0.22, 0.14],
        [0.28, 0.3],
        [0.34, 0.48],
        [0.31, 0.6],
        [0.18, 0.69],
        [0, 0.71],
      ],
      leder,
      brust,
      0,
      0,
      0,
      1.05,
      0.72,
      24,
    );
    // Bronzeplatten auf der Brust
    quader(0.38, 0.18, 0.06, bronze, 0, 0.47, 0.215, brust);
    quader(0.3, 0.09, 0.05, bronzeD, 0, 0.33, 0.215, brust);
    for (const s of [-1, 1]) kugel(0.022, knochen, s * 0.15, 0.53, 0.25, brust);
    // Schürze
    quader(0.34, 0.52, 0.03, lederD, 0, -0.13, 0.19, brust).rotation.x = -0.08;
    quader(0.36, 0.04, 0.04, bronzeD, 0, -0.37, 0.215, brust);
    ring(0.21, 0.035, lederD, 0.04, brust, 0.75);
    quader(0.1, 0.09, 0.04, bronze, 0, 0.04, 0.17, brust);
  },
  kopf(h) {
    zylinder(0.09, 0.12, 0.12, haut, 0, -0.08, -0.03, h);
    kugel(0.125, haut, 0, 0.01, 0, h);
    kugel(0.1, bart, 0, -0.085, 0.06, h, 1.1, 1.25, 0.8);
    kugel(0.132, lederD, 0, 0.055, -0.055, h, 1.05, 0.8, 1);
    ring(0.122, 0.018, bronze, 0.085, h, 1.05).position.z = -0.02;
    for (const s of [-1, 1]) kugel(0.022, glut(0xf0a531), s * 0.048, 0.022, 0.118, h);
  },
  arm(a, s) {
    hand(a[2], lederD, 0.085);
    zylinder(0.105, 0.085, 0.2, bronzeD, 0, -0.2, 0, a[1]);
    ring(0.108, 0.018, bronze, -0.11, a[1]);
    const platte = kugel(0.145, bronze, s * 0.02, 0.02, 0, a[0], 1.1, 0.62, 1.15);
    platte.rotation.z = -s * 0.3;
    kugel(0.03, kupfer, s * 0.09, 0.1, 0.09, a[0]);
  },
  waffe(w) {
    zylinder(0.033, 0.04, 0.6, lederD, 0, 0.16, 0, w);
    quader(0.34, 0.21, 0.21, eisen, 0, 0.5, 0, w);
    for (const s of [-1, 1]) quader(0.05, 0.24, 0.24, bronze, s * 0.16, 0.5, 0, w);
    kugel(0.05, bronze, 0, -0.14, 0, w);
  },
  extras({ brust, arme }) {
    // Die gesprungene Glocke
    const glocke = gelenk(brust, 0, 0.4, -0.36);
    glocke.rotation.x = 0.18;
    dreh(
      [
        [0.25, -0.28],
        [0.21, -0.22],
        [0.16, -0.02],
        [0.14, 0.14],
        [0.08, 0.2],
        [0, 0.21],
      ],
      bronze,
      glocke,
    );
    ring(0.24, 0.022, bronzeD, -0.27, glocke);
    ring(0.165, 0.014, kupfer, -0.04, glocke);
    brocken(0.05, bronzeD, 0, 0.24, 0, glocke);
    for (const [y, x, r] of [
      [-0.19, 0.02, 0.4],
      [-0.08, -0.01, -0.5],
      [0.03, 0.02, 0.4],
    ])
      quader(0.018, 0.13, 0.015, glut(0xf0a531), x, y, -0.2 + (y + 0.19) * 0.22, glocke).rotation.z = r;
    for (const s of [-1, 1]) quader(0.05, 0.62, 0.03, lederD, s * 0.19, 0.42, 0.22, brust).rotation.z = s * 0.3;
    // Schild am linken Unterarm
    const halter = gelenk(arme[1][2], 0.11, 0.08, 0.02);
    halter.rotation.z = Math.PI / 2;
    netzScheibe(halter);
  },
};

function netzScheibe(p: T.Object3D) {
  zylinder(0.27, 0.27, 0.045, kupfer, 0, 0, 0, p);
  ring(0.27, 0.025, bronzeD, -0.02, p);
  kugel(0.075, bronze, 0, -0.05, 0, p, 1, 0.7, 1);
  for (let k = 0; k < 5; k++) kugel(0.02, knochen, Math.cos(k) * 0.2, -0.03, Math.sin(k) * 0.2, p);
  kegel(0.03, 0.09, bronze, 0, -0.1, 0, p, Math.PI);
}
