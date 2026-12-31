// Schwarmhirte: schwerer Wabenmantel, Schleierhut, Hirtenstab und kleine Käfige voller Insekten.
import { T, plain, glow, mesh, cyl, ball, box, joint, lathe, band, hand } from '../werkzeug.js';
import { gesicht, haar, hautStoff, tuchStoff, gewand, rohr, werkstoff as mat } from '../koerperteile.js';
import { masse, leder, lederD, bronze, bronzeD, eisenD, stiefel, torso } from './teile.js';
import { rnd } from '../../../kern/mathe.js';

const haut = hautStoff(0xb98d70),
  tuch = tuchStoff(0x57564e),
  innen = tuchStoff(0x3a2f1f),
  stroh = mat(0x6b5530, 0, 0.95),
  holz = mat(0x503a25, 0, 0.9, 'rinde'),
  wabe = mat(0xa67a34, 0.1, 0.5, 'bronze'),
  weiss = plain(0x8d877a, 0, 0.8);
stroh.side = T.DoubleSide;
const schleier = new T.MeshStandardMaterial({
  color: 0x8f8b7c,
  transparent: true,
  opacity: 0.3,
  side: T.DoubleSide,
  roughness: 1,
  depthWrite: false,
});

function kaefig(p, x, y, z, g) {
  const k = joint(p, x, y, z);
  k.scale.setScalar(g);
  for (let n = 0; n < 8; n++)
    cyl(0.004, 0.004, 0.13, bronze, Math.sin(n * 0.785) * 0.045, 0, Math.cos(n * 0.785) * 0.045, k);
  [-0.065, 0.065].forEach((h) => cyl(0.052, 0.052, 0.012, bronzeD, 0, h, 0, k));
  lathe(
    [
      [0.05, 0.07],
      [0.03, 0.1],
      [0, 0.115],
    ],
    bronzeD,
    k,
  );
  mesh(new T.TorusGeometry(0.016, 0.004, 6, 12), bronze, 0, 0.128, 0, k);
  for (let n = 0; n < 5; n++)
    ball(
      0.009,
      glow(n % 2 ? 0xd98a24 : 0x8a5314),
      (rnd(n, 1) - 0.5) * 0.05,
      (rnd(n, 2) - 0.5) * 0.09,
      (rnd(n, 3) - 0.5) * 0.05,
      k,
      1.4,
      0.8,
      0.8,
    );
}

export const schwarmhirte = {
  farben: { haut: [haut], tuch: [tuch] },
  haltung: {
    arme: [
      [-0.72, -0.85, -0.38],
      [-0.35, -0.95, 0.12],
    ],
    beine: 0.04,
    kopf: [0.14, -0.12],
  },
  masse: masse({ neigung: 0.09, schulter: 0.23, kopf: [0.81, 0.045], groesse: 1.0 }),
  stoffe: () => ({ oberschenkel: lederD, unterschenkel: lederD, oberarm: leder, unterarm: leder }),
  fuss: (o) => stiefel(o, lederD, leder),
  rumpf(chest, { body }) {
    torso(chest, leder, 1.12, 0.8);
    gewand(
      body,
      innen,
      [
        [0.2, 0.05],
        [0.23, -0.2],
        [0.27, -0.55],
        [0.31, -0.8],
      ],
      { falten: 13, tiefe: 0.1, riss: 0.08, saat: 2, sz: 0.88 },
    );
    // Wabenplatten auf dem Lederwams
    for (let r = 0; r < 7; r++)
      for (let c = -3; c < 4; c++) {
        const a = (c + (r % 2) * 0.5) * 0.3,
          rad = 0.196 + r * 0.007;
        const o = cyl(
          0.036,
          0.031,
          0.02,
          (r * 3 + c) % 4 ? wabe : lederD,
          Math.sin(a) * rad * 1.08,
          0.05 + r * 0.064,
          Math.cos(a) * rad * 0.84,
          chest,
        );
        o.geometry = new T.CylinderGeometry(0.037, 0.03, 0.022, 6);
        o.rotation.set(Math.PI / 2, 0, 0);
        const g = joint(chest, 0, 0, 0);
        g.add(o);
        o.position.set(0, 0.05 + r * 0.064, rad * 0.9);
        g.rotation.y = a;
        g.scale.x = 1.12;
      }
    band(0.215, 0.026, lederD, 0.0, chest, 0.82);
    kaefig(chest, 0.15, -0.14, 0.2, 1.15);
    kaefig(chest, 0.05, -0.18, 0.22, 0.95);
    [
      [0.15, 0.2],
      [0.05, 0.22],
    ].forEach(([x, z]) => cyl(0.004, 0.004, 0.09, eisenD, x, -0.01, z, chest));
  },
  kopf(h) {
    h.scale.setScalar(0.97);
    gesicht(h, haut, { alt: 1.3, bart: 0.25, schmal: 0.96 });
    haar(h, weiss, { zahl: 40, laenge: 0.22, von: 1.2, bis: 5.08, hoch: 0.0 });
    // Strohhut mit geknickter Krempe
    const k = lathe(
      [
        [0.31, 0.035],
        [0.25, 0.058],
        [0.17, 0.078],
        [0.115, 0.09],
        [0.108, 0.15],
        [0.09, 0.19],
        [0, 0.2],
      ],
      stroh,
      h,
      0,
      0,
      0,
      1,
      1.02,
      48,
    );
    const v = k.geometry.attributes.position;
    for (let i = 0; i < v.count; i++) {
      const r = Math.hypot(v.getX(i), v.getZ(i)),
        a = Math.atan2(v.getX(i), v.getZ(i));
      if (r > 0.12)
        v.setY(i, v.getY(i) + (Math.sin(a * 3 + 1) * 0.03 + rnd(Math.round(a * 9), 2) * 0.018) * ((r - 0.12) / 0.19));
    }
    k.geometry.computeVertexNormals();
    band(0.114, 0.012, lederD, 0.1, h, 1.02);
    [0.16, 0.2, 0.24, 0.28].forEach((r) => band(r, 0.003, lederD, 0.082 - (r - 0.16) * 0.31, h, 1.02));
    const s = gewand(
      h,
      tuchStoff(0xffffff),
      [
        [0.24, 0.05],
        [0.235, -0.06],
        [0.24, -0.18],
        [0.27, -0.29],
      ],
      { falten: 15, tiefe: 0.07, riss: 0.05, sz: 1, offen: 1.5, saat: 5 },
    );
    s.material = schleier;
  },
  arm({ arm: a }) {
    gewand(
      a[1],
      tuch,
      [
        [0.06, 0.03],
        [0.075, -0.06],
        [0.105, -0.17],
        [0.12, -0.24],
      ],
      { falten: 6, tiefe: 0.12, riss: 0.07, sz: 1, saat: 4 },
    );
    [-0.2, -0.24].forEach((y) => band(0.047, 0.008, lederD, y, a[1]));
    hand(a[2], lederD, 0.046);
  },
  waffe(w) {
    const st = joint(w, 0, 0, 0);
    st.name = 'senkrecht';
    rohr(
      st,
      holz,
      [
        [0, -1.12, 0],
        [0.012, -0.6, 0.01],
        [-0.01, 0, 0],
        [0.01, 0.5, 0],
        [0, 0.78, 0],
        [0.05, 0.93, 0],
        [0.16, 0.95, 0],
        [0.2, 0.85, 0],
        [0.14, 0.78, 0],
      ],
      0.022,
      70,
    );
    [0.32, 0.36, 0.4, -0.05, -0.01].forEach((y) => band(0.026, 0.007, lederD, y, st));
    kaefig(st, 0.2, 0.62, 0, 1.35);
    cyl(0.004, 0.004, 0.08, eisenD, 0.2, 0.82, 0, st);
  },
  extras({ chest, body }) {
    gewand(
      body,
      tuch,
      [
        [0.1, 0.74],
        [0.2, 0.68],
        [0.285, 0.56],
        [0.31, 0.3],
        [0.35, -0.1],
        [0.42, -0.55],
        [0.47, -0.84],
      ],
      { falten: 12, tiefe: 0.13, riss: 0.13, saat: 12, offen: 1.55, sz: 0.9 },
    );
    gewand(
      chest,
      tuch,
      [
        [0.1, 0.75],
        [0.2, 0.69],
        [0.29, 0.57],
        [0.33, 0.42],
      ],
      { falten: 9, tiefe: 0.08, riss: 0.1, saat: 14, offen: 1.0, sz: 0.88 },
    );
    ball(0.03, bronze, 0, 0.62, 0.2, chest, 1, 1, 0.5);
    rohr(
      chest,
      bronzeD,
      [
        [-0.13, 0.63, 0.17],
        [0, 0.6, 0.21],
        [0.13, 0.63, 0.17],
      ],
      0.009,
    );
    // Bienenkorb auf dem Rücken
    const k = joint(chest, 0.05, 0.42, -0.36);
    for (let r = 0; r < 8; r++) band(0.17 - Math.max(0, r - 3) ** 1.7 * 0.012, 0.026, stroh, -0.16 + r * 0.045, k);
    ball(0.028, plain(0x050403), 0.0, -0.05, -0.18, k);
    box(0.02, 0.3, 0.02, leder, 0.12, 0.05, 0.12, k);
  },
};
