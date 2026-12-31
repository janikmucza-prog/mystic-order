// Dornenjäger: geduckter Waldläufer im Rindenpanzer, Bolzenwerfer am Arm, Ranke in der Schulter.
import { T, plain, mesh, cyl, ball, box, joint, cone, band, hand } from '../werkzeug.js';
import { gesicht, hautStoff, tuchStoff, gewand, rohr, werkstoff as mat } from '../koerperteile.js';
import { masse, leder, lederD, eisen, eisenD, knochen, dunkel, stiefel, torso } from './teile.js';
import { rnd } from '../../../kern/mathe.js';

const haut = hautStoff(0xa87a58),
  tuch = tuchStoff(0x3a4228),
  rinde = mat(0x57432e, 0, 0.98, 'rinde'),
  rindeH = mat(0x7a6144, 0, 0.98, 'rinde'),
  ranke = mat(0x34401f, 0, 0.8),
  blatt = mat(0x47552a, 0, 0.8),
  hose = mat(0x2a2419);
rinde.bumpScale = rindeH.bumpScale = 0.02;
blatt.side = T.DoubleSide;

const blattForm = new T.Shape();
blattForm.moveTo(0, 0);
blattForm.quadraticCurveTo(0.05, 0.05, 0, 0.17);
blattForm.quadraticCurveTo(-0.05, 0.05, 0, 0);

const scholle = (p, m, x, y, z, b, h, rx, ry, rz, k) => {
  const g = new T.BoxGeometry(b, h, 0.03, 5, 7, 1),
    v = g.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const w = rnd(Math.round(v.getX(i) * 90) + k, Math.round(v.getY(i) * 60));
    v.setXYZ(
      i,
      v.getX(i) * (0.88 + w * 0.2),
      v.getY(i) + (w - 0.5) * 0.035,
      v.getZ(i) - (v.getX(i) / b) ** 2 * b * 0.55 + w * 0.012,
    );
  }
  g.computeVertexNormals();
  mesh(g, m, x, y, z, p).rotation.set(rx, ry, rz);
};

export const dornenjaeger = {
  farben: { haut: [haut], tuch: [tuch] },
  haltung: {
    arme: [
      [-0.15, -0.75, -0.3],
      [-1.02, -0.5, 0.12],
    ],
    beine: 0.26,
    kopf: [-0.12, 0.2],
    senken: 0.05,
  },
  masse: masse({ neigung: 0.2, kopf: [0.8, 0.06], schulter: 0.215, armDicke: [0.052, 0.042], groesse: 0.99 }),
  stoffe: () => ({ oberschenkel: hose, unterschenkel: hose, oberarm: leder, unterarm: lederD }),
  fuss(o) {
    stiefel(o, lederD, ranke);
    for (let k = 0; k < 3; k++)
      scholle(o.bein[1], k % 2 ? rindeH : rinde, 0, -0.12 - k * 0.09, 0.085, 0.11, 0.12, -0.08, 0, 0, k);
    scholle(o.bein[0], rinde, o.s * 0.05, -0.17, 0.09, 0.14, 0.2, -0.05, o.s * 0.4, 0, 4);
  },
  rumpf(chest, { body }) {
    torso(chest, lederD, 1, 0.66);
    for (let r = 0; r < 5; r++)
      for (let c = -2; c < 3; c++) {
        const a = c * 0.47 + (r % 2 ? 0.2 : 0),
          rad = 0.165 + r * 0.013;
        scholle(
          chest,
          (r + c) % 2 ? rinde : rindeH,
          Math.sin(a) * rad * 1.05,
          0.08 + r * 0.115,
          Math.cos(a) * rad * 0.78,
          0.115,
          0.155,
          -0.1,
          a,
          (rnd(r, c + 5) - 0.5) * 0.25,
          r * 5 + c,
        );
      }
    gewand(
      body,
      tuch,
      [
        [0.18, 0.05],
        [0.21, -0.12],
        [0.26, -0.36],
        [0.29, -0.5],
      ],
      { falten: 9, tiefe: 0.2, riss: 0.22, saat: 11, offen: 0.9, sz: 0.85 },
    );
    band(0.185, 0.02, leder, 0.02, chest, 0.76);
    [-0.15, -0.09, 0.1].forEach((x, k) => {
      cyl(0.02, 0.017, 0.085, k === 1 ? knochen : ranke, x, -0.04, 0.15, chest);
      cyl(0.011, 0.011, 0.03, lederD, x, 0.018, 0.15, chest);
    });
    // Riemen mit Bolzen quer über die Brust
    rohr(
      chest,
      leder,
      [
        [-0.19, 0.6, 0.05],
        [-0.05, 0.42, 0.185],
        [0.13, 0.16, 0.16],
        [0.18, 0.04, 0.05],
      ],
      0.018,
    );
    for (let k = 0; k < 6; k++) {
      const t = k / 6,
        b = cyl(0.007, 0.007, 0.1, knochen, -0.13 + t * 0.25, 0.54 - t * 0.34, 0.165 + Math.sin(t * 3) * 0.035, chest);
      b.rotation.z = -0.6;
    }
  },
  kopf(h) {
    h.scale.setScalar(0.96);
    gesicht(h, haut, { schmal: 0.94, bart: 0.7, alt: 0.5 });
    // Tuch vor Mund und Hals
    gewand(
      h,
      tuch,
      [
        [0.082, -0.035],
        [0.098, -0.075],
        [0.1, -0.13],
        [0.13, -0.21],
      ],
      { falten: 8, tiefe: 0.09, riss: 0.02, sz: 1.08, saat: 3 },
    );
    // Kapuze
    gewand(
      h,
      tuch,
      [
        [0.004, 0.185],
        [0.07, 0.17],
        [0.122, 0.09],
        [0.135, -0.02],
        [0.15, -0.14],
        [0.2, -0.24],
      ],
      { falten: 7, tiefe: 0.09, riss: 0.05, offen: 1.75, sz: 1.14, saat: 8 },
    );
    for (let k = 0; k < 34; k++) {
      const a = 0.85 + (k / 33) * 4.6,
        y = 0.12 - rnd(k, 2) * 0.27,
        r = 0.128 + (0.1 - y) * 0.12;
      const o = mesh(new T.ShapeGeometry(blattForm, 6), blatt, Math.sin(a) * r, y, Math.cos(a) * r * 1.12, h);
      o.rotation.set(-0.5, a, Math.PI + (rnd(k, 4) - 0.5) * 1.1);
      o.scale.setScalar(0.55 + rnd(k, 3) * 0.5);
    }
  },
  arm({ s, arm: a }) {
    hand(a[2], lederD, 0.045);
    band(0.05, 0.01, ranke, -0.08, a[1]);
    band(0.045, 0.01, ranke, -0.2, a[1]);
    scholle(a[0], rindeH, s * 0.035, -0.12, 0.04, 0.1, 0.16, 0, s * 0.7, 0, 9);
    if (s < 0) return;
    // Bolzenwerfer auf dem Unterarm
    const w = joint(a[1], 0, -0.16, 0.075);
    box(0.05, 0.4, 0.04, rindeH, 0, -0.05, 0, w);
    box(0.022, 0.42, 0.022, eisenD, 0, -0.06, 0.025, w);
    [-1, 1].forEach((q) =>
      rohr(
        w,
        eisen,
        [
          [0, -0.22, 0.01],
          [q * 0.12, -0.2, 0.01],
          [q * 0.21, -0.1, 0.01],
          [q * 0.24, -0.02, 0.01],
        ],
        0.011,
      ),
    );
    [-1, 1].forEach((q) =>
      rohr(
        w,
        knochen,
        [
          [q * 0.24, -0.02, 0.012],
          [q * 0.1, 0.03, 0.02],
          [0, 0.07, 0.03],
        ],
        0.003,
      ),
    );
    cyl(0.006, 0.006, 0.42, knochen, 0, -0.12, 0.045, w);
    cone(0.017, 0.07, eisen, 0, -0.36, 0.045, w, Math.PI);
    cyl(0.028, 0.028, 0.03, eisenD, 0.03, 0.08, 0.01, w).rotation.z = Math.PI / 2;
  },
  waffe(w) {
    // gebogenes Rodemesser
    cyl(0.017, 0.019, 0.14, leder, 0, 0, 0, w);
    const f = new T.Shape();
    f.moveTo(-0.02, 0.07);
    f.quadraticCurveTo(-0.03, 0.26, 0.09, 0.42);
    f.quadraticCurveTo(0.03, 0.24, 0.03, 0.07);
    mesh(new T.ExtrudeGeometry(f, { depth: 0.01, bevelSize: 0.004, bevelThickness: 0.004 }), eisen, 0, 0, -0.005, w);
  },
  extras({ chest }) {
    scholle(chest, rinde, 0.24, 0.63, 0.02, 0.2, 0.2, -1.1, 0.2, -0.5, 21);
    scholle(chest, rindeH, 0.29, 0.56, 0.03, 0.18, 0.18, -0.7, 0.5, -0.8, 22);
    ball(0.075, rinde, -0.22, 0.63, 0, chest, 1.1, 0.8, 1);
    const wege = [
      [
        [-0.22, 0.62, 0],
        [-0.32, 0.76, 0.02],
        [-0.27, 0.94, 0.06],
        [-0.38, 1.06, 0.12],
        [-0.47, 1.02, 0.18],
      ],
      [
        [-0.22, 0.66, -0.03],
        [-0.36, 0.78, -0.08],
        [-0.44, 0.7, 0.0],
        [-0.5, 0.8, 0.05],
      ],
      [
        [-0.2, 0.6, 0.06],
        [-0.1, 0.5, 0.18],
        [0.03, 0.36, 0.19],
        [0.0, 0.2, 0.18],
      ],
    ];
    wege.forEach((q, n) => {
      const kurve = new T.CatmullRomCurve3(q.map((v) => new T.Vector3(...v)));
      rohr(chest, ranke, q, n ? 0.012 : 0.019);
      for (let k = 1; k < 10; k++) {
        const p = kurve.getPoint(k / 10);
        const d = cone(0.007, 0.045, knochen, p.x, p.y, p.z + 0.015, chest, 1.2 + k, k * 1.7);
        d.scale.x = 0.8;
        if (k % 3 === 0) {
          const b = mesh(new T.ShapeGeometry(blattForm, 6), blatt, p.x, p.y, p.z, chest);
          b.rotation.set(0.4, k, k * 1.3);
          b.scale.setScalar(0.65);
        }
      }
    });
    ball(0.012, dunkel, -0.47, 1.02, 0.185, chest);
  },
};
