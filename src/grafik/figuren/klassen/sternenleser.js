// Sternenleser: hagerer Seher in schwerer Robe mit gestickter Sternkarte und Krone aus Messringen.
import { T, plain, glow, mesh, cyl, ball, box, joint, lathe, band, hand } from '../werkzeug.js';
import { gesicht, bart, hautStoff, tuchStoff, gewand, kette, rohr, werkstoff as mat } from '../koerperteile.js';
import { masse, lederD, bronze, bronzeD, stiefel, torso } from './teile.js';
import { rnd } from '../../../kern/mathe.js';

const haut = hautStoff(0x4a2f22),
  handS = plain(0x4a2f22, 0, 0.6),
  tuch = tuchStoff(0x232a44),
  futter = tuchStoff(0x4a3a28),
  garn = plain(0xb8a068, 0.5, 0.45),
  grau = mat(0x77736a),
  stein = mat(0x606466, 0, 0.95, 'eisen'),
  papier = mat(0x9a8a68);

export const sternenleser = {
  farben: { haut: [haut, handS], tuch: [tuch] },
  haltung: {
    arme: [
      [-0.95, -1.0, -0.42],
      [-0.5, -1.15, 0.12],
    ],
    beine: 0.04,
    kopf: [0.06, -0.12],
  },
  masse: masse({ huefte: 1.03, schulter: 0.205, armDicke: [0.044, 0.036], neigung: 0.05, kopf: [0.835, 0.03] }),
  stoffe: () => ({ oberschenkel: lederD, unterschenkel: lederD, oberarm: lederD, unterarm: lederD }),
  fuss: (o) => stiefel(o, lederD, bronzeD),
  rumpf(chest, { body }) {
    torso(chest, lederD, 0.95, 0.68);
    gewand(
      body,
      futter,
      [
        [0.08, 0.72],
        [0.17, 0.62],
        [0.2, 0.4],
        [0.175, 0.05],
        [0.22, -0.4],
        [0.3, -0.98],
      ],
      { falten: 14, tiefe: 0.1, riss: 0.03, saat: 4, sz: 0.76 },
    );
    gewand(
      body,
      tuch,
      [
        [0.1, 0.74],
        [0.2, 0.66],
        [0.25, 0.5],
        [0.235, 0.1],
        [0.3, -0.4],
        [0.41, -0.96],
      ],
      { falten: 9, tiefe: 0.14, riss: 0.06, saat: 7, offen: 0.85, sz: 0.8 },
    );
    // Sternbilder, mit Garn auf die Robe gestickt
    const ort = (a, y) => {
      const t = (0.5 - y) / 1.46,
        r = (y > 0.1 ? 0.252 : 0.24 + (0.1 - y) * 0.165) * (1 + t * 0.09) + 0.008;
      return [Math.sin(a) * r, y, Math.cos(a) * r * 0.8];
    };
    [
      [
        [0.75, 0.42],
        [0.95, 0.2],
        [0.7, 0.0],
        [1.05, -0.2],
        [0.8, -0.45],
        [1.1, -0.7],
      ],
      [
        [-0.7, 0.35],
        [-1.0, 0.1],
        [-0.75, -0.15],
        [-0.95, -0.4],
        [-0.7, -0.62],
        [-1.05, -0.8],
      ],
    ].forEach((bild) => {
      const p = bild.map((q) => ort(...q));
      p.forEach((q, k) => {
        const s = mesh(new T.OctahedronGeometry(0.019), garn, ...q, body);
        s.scale.set(0.7, 1.5, 0.35);
        if (k) rohr(body, garn, [p[k - 1], q], 0.0035, 2);
      });
    });
    for (let k = 0; k < 60; k++) {
      const s = (k % 2 ? 1 : -1) * (0.6 + rnd(k, 1) * 1.6);
      ball(0.0055, garn, ...ort(s, 0.45 - rnd(k, 2) * 1.35), body);
    }
    band(0.182, 0.02, bronzeD, 0.02, chest, 0.78);
    kette(chest, bronze, [-0.12, 0.03, 0.13], [0.1, 0.03, 0.14], 0.16, 16, 0.013);
    cyl(0.045, 0.045, 0.012, bronze, 0, -0.15, 0.165, chest).rotation.x = Math.PI / 2;
    box(0.05, 0.05, 0.015, bronzeD, 0, -0.15, 0.17, chest).rotation.z = 0.785;
    [0, 1].forEach(
      (k) => (cyl(0.02, 0.02, 0.22, papier, 0.17 + k * 0.03, -0.05, 0.08 - k * 0.04, chest).rotation.z = 0.25),
    );
  },
  kopf(h) {
    h.scale.setScalar(0.95);
    gesicht(h, haut, { schmal: 0.93, alt: 1.2, kinn: 1 });
    bart(h, grau, { zahl: 70, laenge: 0.24 });
    lathe(
      [
        [0.103, 0.03],
        [0.107, 0.09],
        [0.08, 0.135],
        [0, 0.15],
      ],
      tuch.clone(),
      h,
      0,
      0,
      -0.008,
      1,
      1.14,
      28,
    ).material.vertexColors = false;
    // Ringkrone: vier gekippte Messringe auf Stützen
    [
      [0.128, 0.09, 0.05, 0.02],
      [0.155, 0.135, -0.16, 0.12],
      [0.135, 0.19, 0.2, -0.15],
      [0.1, 0.245, -0.1, 0.1],
    ].forEach(([r, y, x, z], k) => {
      const o = mesh(new T.TorusGeometry(r, 0.008, 8, 44), k % 2 ? bronzeD : bronze, 0, y, -0.005, h);
      o.rotation.set(Math.PI / 2 + x, z, 0);
      const s = ball(
        0.014,
        k === 2 ? glow(0xf0b050) : garn,
        Math.sin(k * 2 + 0.4) * r,
        y,
        Math.cos(k * 2 + 0.4) * r,
        h,
      );
      s.name = 'stern';
    });
    for (let k = 0; k < 4; k++) {
      const a = k * 1.571 + 0.785;
      rohr(
        h,
        bronzeD,
        [
          [Math.sin(a) * 0.125, 0.085, Math.cos(a) * 0.125],
          [Math.sin(a) * 0.145, 0.16, Math.cos(a) * 0.145],
          [Math.sin(a) * 0.09, 0.25, Math.cos(a) * 0.09],
        ],
        0.005,
        10,
      );
    }
  },
  arm({ arm: a }) {
    gewand(
      a[1],
      tuch,
      [
        [0.056, 0.04],
        [0.075, -0.05],
        [0.12, -0.18],
        [0.16, -0.32],
      ],
      { falten: 6, tiefe: 0.13, riss: 0.05, sz: 1, saat: 6 },
    );
    band(0.04, 0.008, bronze, -0.25, a[1]);
    hand(a[2], handS, 0.036);
  },
  waffe(w) {
    // schwebende Steine über der erhobenen Hand
    const p = joint(w, 0, 0.0, 0.3);
    p.name = 'kreist';
    [
      [0, 0, 0, 0.07],
      [0.15, 0.05, 0.03, 0.035],
      [-0.13, -0.03, 0.06, 0.04],
      [0.05, 0.14, -0.1, 0.028],
      [-0.06, 0.1, 0.12, 0.024],
    ].forEach(([x, y, z, g], k) => {
      const o = mesh(new T.IcosahedronGeometry(g, 1), stein, x, z, y, p),
        v = o.geometry.attributes.position;
      for (let i = 0; i < v.count; i++) {
        const f = 0.78 + rnd(Math.round(v.getX(i) * 300) + k, Math.round(v.getY(i) * 300 + v.getZ(i) * 170)) * 0.4;
        v.setXYZ(i, v.getX(i) * f, v.getY(i) * f, v.getZ(i) * f);
      }
      o.geometry.computeVertexNormals();
      if (!k) band(0.052, 0.006, glow(0xf0a531), 0, o, 1);
    });
  },
  extras({ chest }) {
    gewand(
      chest,
      futter,
      [
        [0.085, 0.77],
        [0.13, 0.735],
        [0.2, 0.67],
        [0.24, 0.58],
      ],
      { falten: 9, tiefe: 0.07, riss: 0.03, saat: 9, sz: 0.82, offen: 0.5 },
    );
    gewand(
      chest,
      tuch,
      [
        [0.1, 0.735],
        [0.19, 0.67],
        [0.265, 0.56],
        [0.28, 0.44],
      ],
      { falten: 8, tiefe: 0.09, riss: 0.07, saat: 10, sz: 0.84, offen: 0.95 },
    );
    [-1, 1].forEach((s) => (cyl(0.03, 0.03, 0.012, bronze, s * 0.11, 0.6, 0.175, chest).rotation.x = Math.PI / 2));
    kette(chest, bronze, [-0.11, 0.6, 0.182], [0.11, 0.6, 0.182], 0.05, 12, 0.011);
  },
};
