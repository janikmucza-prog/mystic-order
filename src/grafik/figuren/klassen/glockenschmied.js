// Glockenschmied: massiger Handwerker mit Lederschürze, Bronzeschultern und gesprungener Glocke auf dem Rücken.
import { T, plain, glow, mesh, cyl, ball, box, joint, lathe, band, hand } from '../werkzeug.js';
import { gesicht, bart, hautStoff, tuchStoff, gewand, kette, rohr, werkstoff as mat } from '../koerperteile.js';
import { masse, leder, lederD, eisen, eisenD, bronze, bronzeD, stiefel, torso } from './teile.js';

const haut = hautStoff(0x9a6a4c),
  tuch = tuchStoff(0x5a4a2e),
  hose = mat(0x2a2622),
  arm = plain(0x9a6a4c, 0, 0.6),
  grau = mat(0x2b211a);

export const glockenschmied = {
  farben: { haut: [haut, arm], tuch: [tuch] },
  haltung: {
    arme: [
      [-0.32, -0.55, -0.34],
      [-0.12, -0.5, 0.36],
    ],
    beine: 0.1,
    kopf: [0.1, 0.1],
    drehung: -0.3,
  },
  masse: masse({
    beinAbstand: 0.14,
    beinDicke: [0.115, 0.08],
    neigung: 0.1,
    kopf: [0.8, 0.07],
    schulter: 0.31,
    armLaenge: [0.33, 0.3],
    armDicke: [0.092, 0.074],
    groesse: 1.04,
  }),
  stoffe: () => ({ oberschenkel: hose, unterschenkel: hose, oberarm: arm, unterarm: arm }),
  fuss: (o) => stiefel(o, lederD, eisenD),
  rumpf(chest, { body }) {
    torso(chest, tuch.clone(), 1.36, 0.92).material.vertexColors = false;
    // Schürze: oben am Latz, unten lang und versengt
    const latz = lathe(
      [
        [0.236, 0.02],
        [0.252, 0.3],
        [0.268, 0.5],
      ],
      leder,
      chest,
      0,
      0,
      0.012,
      1.02,
      0.76,
      40,
    );
    latz.geometry = new T.LatheGeometry(
      [
        [0.236, 0.0],
        [0.255, 0.3],
        [0.272, 0.52],
      ].map((q) => new T.Vector2(...q)),
      24,
      -0.75,
      1.5,
    );
    const lederTuch = tuchStoff(0x4a3220);
    gewand(
      body,
      lederTuch,
      [
        [0.235, 0.06],
        [0.25, -0.2],
        [0.275, -0.48],
        [0.29, -0.62],
      ],
      {
        falten: 7,
        tiefe: 0.05,
        offen: 3.5,
        riss: 0.05,
        sx: 1,
        sz: 0.9,
        saat: 3,
      },
    );
    gewand(
      body,
      tuch,
      [
        [0.225, 0.06],
        [0.25, -0.12],
        [0.27, -0.3],
      ],
      { falten: 12, riss: 0.07, saat: 6 },
    );
    band(0.232, 0.034, lederD, 0.03, chest, 0.8);
    box(0.12, 0.1, 0.035, bronze, 0, 0.03, 0.2, chest);
    box(0.07, 0.05, 0.03, bronzeD, 0, 0.03, 0.212, chest);
    [-1, 1].forEach((s) => {
      rohr(
        chest,
        lederD,
        [
          [s * 0.15, 0.5, 0.2],
          [s * 0.19, 0.63, 0.1],
          [s * 0.16, 0.6, -0.12],
        ],
        0.02,
      );
      ball(0.022, bronze, s * 0.15, 0.49, 0.212, chest, 1, 1, 0.5);
    });
    // Werkzeug am Gürtel: Zange und Meißel
    [-0.02, 0.02].forEach((d) => (cyl(0.009, 0.009, 0.26, eisen, 0.2 + d, -0.11, 0.17, chest).rotation.z = d * 6));
    cyl(0.016, 0.01, 0.2, eisenD, -0.21, -0.09, 0.16, chest);
  },
  kopf(h) {
    h.scale.setScalar(1.06);
    gesicht(h, haut, { kinn: 1.3, bart: 1, alt: 0.8, schmal: 1.06 });
    bart(h, grau, { zahl: 95, laenge: 0.21 });
    // Schweißband und Brandkappe
    lathe(
      [
        [0.101, 0.062],
        [0.103, 0.1],
        [0.08, 0.135],
        [0, 0.152],
      ],
      lederD,
      h,
      0,
      0.004,
      -0.002,
      1.02,
      1.17,
      28,
    );
    band(0.103, 0.011, bronzeD, 0.068, h, 1.16);
  },
  arm({ arm: a }) {
    lathe(
      [
        [0.066, -0.29],
        [0.086, -0.2],
        [0.098, -0.09],
        [0.092, -0.06],
      ],
      lederD,
      a[1],
    );
    [-0.1, -0.18, -0.26].forEach((y, k) => band(0.094 - k * 0.011, 0.009, eisenD, y, a[1]));
    hand(a[2], lederD, 0.072);
  },
  waffe(w) {
    cyl(0.021, 0.025, 1.15, mat(0x4e3620, 0, 0.9, 'rinde'), 0, 0.12, 0, w);
    [0.0, 0.05, 0.1].forEach((y) => band(0.027, 0.006, lederD, y, w));
    const k = joint(w, 0, 0.68, 0);
    box(0.17, 0.19, 0.36, eisen, 0, 0, 0, k);
    box(0.2, 0.22, 0.05, eisenD, 0, 0, 0.18, k);
    box(0.2, 0.22, 0.05, eisenD, 0, 0, -0.18, k);
    box(0.185, 0.05, 0.27, bronzeD, 0, 0, 0, k);
    cyl(0.04, 0.04, 0.26, bronze, 0, 0, 0, k);
  },
  extras({ chest, arms }) {
    [-1, 1].forEach((s) => {
      for (let k = 0; k < 4; k++) {
        const p = ball(
          0.15 - k * 0.012,
          k % 2 ? bronzeD : bronze,
          s * (0.3 + k * 0.034),
          0.65 - k * 0.065,
          0,
          chest,
          1.02,
          0.55,
          1.12,
        );
        p.rotation.z = -s * (0.3 + k * 0.2);
      }
      for (let k = -1; k < 2; k++) ball(0.013, eisen, s * 0.36, 0.7, k * 0.075, chest);
    });
    // Die gesprungene Glocke
    const g = joint(chest, 0.14, 0.6, -0.37);
    g.rotation.set(0.12, 0, -0.16);
    const wand = bronze.clone();
    wand.side = T.DoubleSide;
    lathe(
      [
        [0.3, -0.36],
        [0.285, -0.31],
        [0.225, -0.18],
        [0.19, 0.04],
        [0.175, 0.2],
        [0.13, 0.29],
        [0, 0.31],
      ],
      wand,
      g,
      0,
      0,
      0,
      1,
      0.86,
      40,
    );
    [
      [-0.29, 0.28],
      [-0.1, 0.212],
      [0.14, 0.188],
    ].forEach(([y, r]) => band(r, 0.014, bronzeD, y, g, 0.86));
    mesh(new T.TorusGeometry(0.06, 0.02, 8, 18), eisenD, 0, 0.36, 0, g);
    rohr(
      g,
      glow(0xff9a2a),
      [
        [0.13, 0.27, 0.05],
        [0.18, 0.12, 0.05],
        [0.165, 0.0, 0.085],
        [0.21, -0.1, 0.07],
        [0.215, -0.2, 0.09],
      ],
      0.007,
    );
    kette(chest, eisen, [-0.24, 0.6, 0.16], [0.2, 0.18, 0.225], 0.03, 20, 0.02);
    kette(chest, eisen, [0.24, 0.62, 0.14], [0.27, 0.4, -0.2], 0.05, 14, 0.02);
  },
};
