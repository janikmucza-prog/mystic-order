// Gezeitenruferin: hohe Gestalt in nassen, salzverkrusteten Stoffen mit Kupferschmuck.
import { T, plain, mesh, cyl, ball, box, joint, lathe, band, cone, hand } from '../werkzeug.js';
import { gesicht, haar, hautStoff, tuchStoff, gewand, kette, rohr, werkstoff as mat } from '../koerperteile.js';
import { masse, lederD, stiefel, torso } from './teile.js';
import { rnd } from '../../../kern/mathe.js';

const haut = hautStoff(0x6f4631),
  handS = plain(0x6f4631, 0, 0.6),
  tuch = tuchStoff(0x24484c),
  unter = tuchStoff(0x5e625a),
  kupfer = mat(0xc0764a, 0.7, 0.36, 'bronze'),
  gruenspan = mat(0x5a9682, 0.45, 0.6, 'bronze'),
  salz = plain(0xc9c6b8, 0, 0.55),
  schwarz = plain(0x100d0e, 0.1, 0.42);
const wasser = new T.MeshStandardMaterial({
  color: 0x4f9aa6,
  roughness: 0.08,
  metalness: 0.1,
  transparent: true,
  opacity: 0.72,
  emissive: 0x0c3a44,
});

export const gezeitenruferin = {
  farben: { haut: [haut, handS], tuch: [tuch] },
  haltung: {
    arme: [
      [-0.95, -1.05, -0.3],
      [-0.05, -0.35, 0.3],
    ],
    beine: 0.05,
    kopf: [0.02, -0.1],
  },
  masse: masse({
    huefte: 1.02,
    schulter: 0.185,
    armDicke: [0.043, 0.034],
    beinDicke: [0.08, 0.05],
    kopf: [0.835, 0.015],
    groesse: 1.0,
  }),
  stoffe: () => ({ oberschenkel: lederD, unterschenkel: lederD, oberarm: tuch.clone(), unterarm: lederD }),
  fuss: (o) => stiefel(o, lederD, kupfer),
  rumpf(chest, { body, stoff }) {
    stoff.oberarm.vertexColors = false;
    torso(chest, lederD, 0.86, 0.58);
    // Mieder aus Leder mit Kupferrippen, darüber das hochgeschlossene Obergewand
    gewand(
      chest,
      tuch,
      [
        [0.075, 0.71],
        [0.15, 0.65],
        [0.198, 0.55],
        [0.186, 0.4],
        [0.14, 0.16],
        [0.15, 0.02],
      ],
      { falten: 9, tiefe: 0.05, riss: 0, sz: 0.68 },
    );
    for (let k = 0; k < 4; k++)
      band(0.147 - k * 0.002 + k * 0.004, 0.008, k % 2 ? kupfer : gruenspan, 0.06 + k * 0.045, chest, 0.7);
    gewand(
      body,
      unter,
      [
        [0.15, 0.05],
        [0.2, -0.2],
        [0.3, -0.6],
        [0.42, -0.97],
      ],
      { falten: 17, tiefe: 0.15, riss: 0.05, saat: 2, sz: 0.88 },
    );
    gewand(
      body,
      tuch,
      [
        [0.158, 0.06],
        [0.22, -0.18],
        [0.34, -0.58],
        [0.46, -0.9],
      ],
      { falten: 11, tiefe: 0.17, riss: 0.16, saat: 5, offen: 0.95, sz: 0.9 },
    );
    gewand(
      body,
      tuch,
      [
        [0.168, 0.07],
        [0.225, -0.1],
        [0.3, -0.36],
      ],
      { falten: 9, tiefe: 0.15, riss: 0.14, saat: 9, offen: 2.1, mitte: 0.5 },
    );
    // Salzkruste am Saum
    for (let k = 0; k < 150; k++) {
      const a = rnd(k, 1) * 6.283,
        y = -0.95 + rnd(k, 2) ** 2.6 * 0.42,
        r = 0.43 + (y + 0.95) * -0.3 + rnd(k, 4) * 0.035;
      const o = mesh(
        new T.OctahedronGeometry(0.006 + rnd(k, 3) * 0.015),
        salz,
        Math.sin(a) * r,
        y,
        Math.cos(a) * r * 0.9,
        body,
      );
      o.rotation.set(k, k * 2, 0);
    }
    kette(chest, kupfer, [-0.14, 0.05, 0.1], [0.14, 0.05, 0.1], 0.13, 16, 0.013);
    ball(0.028, gruenspan, 0, -0.09, 0.15, chest, 1, 1.3, 0.6);
  },
  kopf(h) {
    h.scale.setScalar(0.94);
    gesicht(h, haut, { schmal: 0.92, kinn: 0.75 });
    haar(h, schwarz, { zahl: 74, laenge: 0.5, von: 0.75, bis: 5.53, hoch: 0.05 });
    // Kupferreif mit hängenden Loten
    band(0.108, 0.009, kupfer, 0.07, h, 1.12, 0, 0.003);
    for (let k = -2; k < 3; k++) {
      cone(
        0.011,
        0.075 - Math.abs(k) * 0.012,
        kupfer,
        k * 0.03,
        0.105 - Math.abs(k) * 0.006,
        0.115 - k * k * 0.007,
        h,
        0.12,
      );
    }
    ball(0.012, gruenspan, 0, 0.066, 0.128, h, 1, 1.5, 0.6);
    [-1, 1].forEach((s) => kette(h, kupfer, [s * 0.1, 0.06, 0.05], [s * 0.1, -0.1, 0.055], 0, 7, 0.008));
  },
  arm({ arm: a }) {
    gewand(
      a[1],
      tuch,
      [
        [0.045, 0.02],
        [0.06, -0.08],
        [0.1, -0.2],
        [0.135, -0.33],
      ],
      { falten: 7, tiefe: 0.14, riss: 0.09, sz: 1, saat: 7 },
    );
    lathe(
      [
        [0.036, -0.27],
        [0.04, -0.2],
        [0.046, -0.12],
      ],
      kupfer,
      a[1],
    );
    hand(a[2], handS, 0.034);
  },
  waffe(w) {
    // schwebender Wassertropfen über der offenen Hand
    const p = joint(w, 0, 0.02, 0.26);
    const g = new T.SphereGeometry(0.085, 30, 22),
      v = g.attributes.position;
    for (let i = 0; i < v.count; i++) {
      const f = 1 + Math.sin(v.getX(i) * 60) * 0.06 + Math.sin(v.getY(i) * 48 + 1) * 0.08;
      v.setXYZ(i, v.getX(i) * f, v.getY(i) * f, v.getZ(i) * f);
    }
    g.computeVertexNormals();
    mesh(g, wasser, 0, 0, 0, p).name = 'schwebt';
    for (let k = 0; k < 9; k++)
      ball(
        0.008 + rnd(k, 1) * 0.012,
        wasser,
        Math.sin(k * 2.4) * 0.14,
        (rnd(k, 2) - 0.5) * 0.22,
        Math.cos(k * 2.4) * 0.14,
        p,
      );
  },
  extras({ chest }) {
    // Muschelschultern und Schalkragen
    [-1, 1].forEach((s) => {
      for (let k = 0; k < 3; k++) {
        const o = ball(
          0.082 - k * 0.01,
          k % 2 ? gruenspan : kupfer,
          s * (0.19 + k * 0.022),
          0.635 - k * 0.045,
          0,
          chest,
          1.05,
          0.5,
          1.1,
        );
        o.rotation.z = -s * (0.35 + k * 0.22);
      }
    });
    gewand(
      chest,
      unter,
      [
        [0.09, 0.73],
        [0.14, 0.7],
        [0.19, 0.63],
        [0.2, 0.57],
      ],
      { falten: 10, tiefe: 0.1, riss: 0.03, sz: 0.76, saat: 4 },
    );
    rohr(
      chest,
      gruenspan,
      [
        [-0.13, 0.62, 0.11],
        [0, 0.55, 0.165],
        [0.13, 0.62, 0.11],
      ],
      0.011,
    );
    cyl(0.03, 0.03, 0.012, kupfer, 0, 0.55, 0.172, chest).rotation.x = Math.PI / 2;
    box(0.055, 0.09, 0.04, lederD, 0.155, -0.02, 0.09, chest);
  },
};
