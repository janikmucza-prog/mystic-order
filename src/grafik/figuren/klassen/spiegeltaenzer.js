// Spiegeltänzer: schlanker Klingenkämpfer in geschwärztem Leder, besetzt mit Spiegelscherben, halbe Glasmaske.
import { T, plain, mesh, cyl, ball, box, joint, lathe, cone, band, hand } from '../werkzeug.js';
import { gesicht, haar, hautStoff, tuchStoff, gewand, rohr, werkstoff as mat } from '../koerperteile.js';
import { masse, lederD, eisenD, stiefel, torso } from './teile.js';
import { rnd } from '../../../kern/mathe.js';

const haut = hautStoff(0xc09a80),
  tuch = tuchStoff(0x262a3a),
  anzug = mat(0x26282f, 0, 0.5, 'leder'),
  silber = plain(0xb4c2ca, 0.3, 0.25),
  schwarz = plain(0x0d0b0c, 0.1, 0.45);
const spiegel = new T.MeshStandardMaterial({
  color: 0x7f959a,
  metalness: 1,
  roughness: 0.2,
  side: T.DoubleSide,
  flatShading: true,
});

const scherbe = (p, x, y, z, g, a, k) => {
  const f = new T.Shape(),
    n = 4 + Math.floor(rnd(k, 1) * 2);
  for (let i = 0; i < n; i++) {
    const w = (i / n) * 6.283 + rnd(k, i) * 0.7,
      r = g * (0.55 + rnd(k + 3, i) * 0.7);
    i ? f.lineTo(Math.sin(w) * r * 0.7, Math.cos(w) * r * 1.3) : f.moveTo(Math.sin(w) * r * 0.7, Math.cos(w) * r * 1.3);
  }
  const o = mesh(
    new T.ExtrudeGeometry(f, { depth: 0.008, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 }),
    spiegel,
    x,
    y,
    z,
    p,
  );
  o.rotation.set((rnd(k, 8) - 0.5) * 0.5, a + (rnd(k, 9) - 0.5) * 0.4, rnd(k, 7) * 2);
  return o;
};

function klinge(hand, l) {
  const w = joint(hand, 0, 0, 0);
  w.rotation.x = 1.25; // Spitze zum Boden
  cyl(0.015, 0.017, 0.15, lederD, 0, 0, 0, w);
  ball(0.022, silber, 0, -0.09, 0, w);
  const q = box(0.15, 0.018, 0.03, silber, 0, 0.085, 0, w);
  q.rotation.z = 0.12;
  const f = new T.Shape();
  f.moveTo(-0.02, 0.09);
  f.lineTo(-0.027, l * 0.7);
  f.lineTo(0.004, l);
  f.lineTo(0.022, l * 0.66);
  f.lineTo(0.018, 0.09);
  mesh(
    new T.ExtrudeGeometry(f, { depth: 0.006, bevelSize: 0.006, bevelThickness: 0.005, bevelSegments: 1 }),
    spiegel,
    0,
    0,
    -0.003,
    w,
  );
}

export const spiegeltaenzer = {
  farben: { haut: [haut], tuch: [tuch] },
  haltung: {
    arme: [
      [0.12, -0.42, -0.42],
      [-0.18, -0.5, 0.5],
    ],
    beine: 0.24,
    kopf: [0.05, 0.25],
    drehung: -0.2,
  },
  masse: masse({ huefte: 1.02, schulter: 0.2, armDicke: [0.046, 0.037], beinDicke: [0.074, 0.05], neigung: 0.05 }),
  stoffe: () => ({ oberschenkel: anzug, unterschenkel: anzug, oberarm: anzug, unterarm: anzug }),
  fuss(o) {
    stiefel(o, lederD, eisenD);
    scherbe(o.bein[0], o.s * 0.05, -0.2, 0.075, 0.05, o.s * 0.5, 30 + o.s);
    scherbe(o.bein[1], o.s * 0.02, -0.17, 0.08, 0.04, o.s * 0.2, 34 + o.s);
    band(0.083, 0.008, lederD, -0.28, o.bein[0]);
  },
  rumpf(chest, { body }) {
    torso(chest, anzug, 0.94, 0.6);
    gewand(
      chest,
      tuch,
      [
        [0.075, 0.71],
        [0.16, 0.65],
        [0.219, 0.54],
        [0.2, 0.36],
        [0.155, 0.12],
        [0.16, 0.0],
      ],
      { falten: 8, tiefe: 0.05, riss: 0, sz: 0.64, offen: 0.6, saat: 5 },
    );
    gewand(
      body,
      tuch,
      [
        [0.165, 0.05],
        [0.19, -0.15],
        [0.25, -0.45],
        [0.31, -0.78],
      ],
      { falten: 8, tiefe: 0.2, riss: 0.2, offen: 2.7, sz: 0.85, saat: 3 },
    );
    for (let k = 0; k < 19; k++) {
      const a = (rnd(k, 21) - 0.5) * 2.1,
        y = 0.14 + rnd(k, 22) * 0.45,
        r = 0.165 + (y - 0.1) * 0.12;
      scherbe(chest, Math.sin(a) * r, y, Math.cos(a) * r * 0.66, 0.026 + rnd(k, 23) * 0.024, a, k);
    }
    [0.01, 0.06].forEach((y) => band(0.168, 0.014, lederD, y, chest, 0.68));
    box(0.05, 0.05, 0.02, silber, 0, 0.03, 0.12, chest);
    for (let k = 0; k < 4; k++) {
      const m = cone(0.013, 0.1, silber, 0.1 + k * 0.022, -0.03, 0.105 - k * 0.018, chest, Math.PI);
      m.scale.z = 0.4;
    }
    rohr(
      chest,
      lederD,
      [
        [0.17, 0.6, 0.05],
        [0.04, 0.42, 0.155],
        [-0.13, 0.12, 0.11],
      ],
      0.013,
    );
  },
  kopf(h) {
    h.scale.setScalar(0.94);
    gesicht(h, haut, { schmal: 0.9, kinn: 0.9 });
    haar(h, schwarz, { zahl: 64, laenge: 0.16, von: 0.95, bis: 5.6, hoch: 0.04 });
    // halbe Maske aus gesprungenem Spiegelglas
    const g = new T.SphereGeometry(1, 9, 9, Math.PI * 0.5, Math.PI * 0.5, 0.75, 1.35);
    const m = mesh(g, spiegel, 0.0, 0.01, 0.014, h);
    m.scale.set(0.098, 0.135, 0.125);
    [0.03, -0.045].forEach((y) =>
      rohr(
        h,
        lederD,
        [
          [0.01, y + 0.012, 0.128],
          [0.07, y + 0.006, 0.105],
          [0.1, y, 0.01],
          [0.05, y, -0.1],
        ],
        0.0045,
      ),
    );
    gewand(
      h,
      tuch,
      [
        [0.075, -0.1],
        [0.1, -0.13],
        [0.12, -0.17],
        [0.125, -0.21],
      ],
      { falten: 7, tiefe: 0.08, riss: 0.02, sz: 0.95, saat: 6 },
    );
  },
  arm({ s, arm: a }) {
    lathe(
      [
        [0.04, -0.26],
        [0.05, -0.16],
        [0.056, -0.05],
      ],
      lederD,
      a[1],
    );
    for (let k = 0; k < 3; k++) scherbe(a[1], s * 0.02, -0.07 - k * 0.07, 0.052, 0.027, 0, 50 + k * 3 + s);
    hand(a[2], lederD, 0.04);
    if (s < 0) return;
    const g = joint(a[2], 0, -0.06, 0.01);
    g.rotation.set(Math.PI / 2.2, 0, 0);
    klinge(g, 0.72);
  },
  waffe: (w) => klinge(w, 0.82),
  extras({ chest }) {
    [-1, 1].forEach((s) => {
      ball(0.075, anzug, s * 0.2, 0.61, 0, chest, 1.1, 0.7, 1.05);
      for (let k = 0; k < 6; k++) {
        const o = scherbe(
          chest,
          s * (0.2 + k * 0.014),
          0.66 - k * 0.014,
          0.06 - k * 0.027,
          0.055 - k * 0.003,
          0,
          70 + k + s * 9,
        );
        o.rotation.set(-0.5 + k * 0.16, s * 0.5, -s * (0.85 + k * 0.06));
      }
    });
  },
};
