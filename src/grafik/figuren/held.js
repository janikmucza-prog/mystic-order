// Der Held: Plattenrüstung, Umhang, Wappenschild.
import { T, mat, plain, glow, mesh, cyl, ball, box, joint, lathe, cone, band, hand } from './werkzeug.js';

const steel = plain(0x767b86, 0.72, 0.38),
  steelD = plain(0x42464f, 0.7, 0.45),
  gold = plain(0x9a7632, 0.8, 0.35);
const leatherD = mat(0x1f140c),
  leather = mat(0x3a2616),
  mail = mat(0x5c5e63, 0.3, 0.6),
  red = plain(0x4a0b09, 0, 0.95),
  dark = plain(0x070504),
  bone = mat(0xb4a382);

export const held = {
  masse: {
    huefte: 0.98,
    beinAbstand: 0.12,
    beinDicke: [0.083, 0.064],
    neigung: 0.03,
    kopf: [0.81, 0.015],
    schulter: 0.245,
    armLaenge: [0.33, 0.31],
    armDicke: [0.06, 0.05],
    armWinkel: 0.17,
    groesse: 1,
  },
  stoffe: () => ({ oberschenkel: mail, unterschenkel: steel, oberarm: mail, unterarm: steel }),
  fuss({ s, bein: l }) {
    const f = l[2];
    l[0].scale.y = 1.07;
    ball(0.078, steel, 0, 0, 0.035, l[1], 1, 1.05, 0.9);
    cone(0.03, 0.07, gold, 0, 0, 0.11, l[1], Math.PI / 2);
    lathe(
      [
        [0, -0.34],
        [0.075, -0.33],
        [0.098, -0.12],
        [0.09, -0.04],
        [0, -0.03],
      ],
      steelD,
      l[1],
    );
    box(0.14, 0.085, 0.2, steelD, 0, 0.0, 0.035, f);
    ball(0.07, steel, 0, -0.005, 0.14, f, 1, 0.62, 1.25);
    const t = box(0.17, 0.25, 0.05, steel, s * 0.02, -0.14, 0.085, l[0]);
    t.rotation.x = -0.06;
    box(0.175, 0.022, 0.058, gold, s * 0.02, -0.265, 0.092, l[0]);
  },
  rumpf(chest) {
    lathe(
      [
        [0, 0.02],
        [0.15, 0.02],
        [0.165, 0.14],
        [0.215, 0.3],
        [0.262, 0.47],
        [0.255, 0.57],
        [0.16, 0.66],
        [0.075, 0.7],
        [0, 0.7],
      ],
      steel,
      chest,
      0,
      0,
      0,
      0.86,
      0.6,
      28,
    );
    cyl(0.012, 0.02, 0.42, gold, 0, 0.37, 0.183, chest).rotation.x = 0.12;
    ball(0.038, gold, 0, 0.5, 0.186, chest, 1, 1.2, 0.4);
    ball(0.016, glow(0xb01810), 0, 0.5, 0.202, chest);
    [0.09, 0.15, 0.21].forEach((y, k) => band(0.138 + k * 0.007, 0.012, steelD, y, chest, 0.7));
    band(0.14, 0.028, leather, 0.035, chest, 0.72);
    box(0.075, 0.075, 0.03, gold, 0, 0.035, 0.14, chest);
    lathe(
      [
        [0.23, -0.17],
        [0.205, -0.07],
        [0.168, 0.03],
      ],
      mail,
      chest,
      0,
      0,
      0,
      0.82,
      0.7,
    );
    const tab = box(0.15, 0.4, 0.018, red, 0, -0.19, 0.175, chest);
    tab.rotation.x = -0.07;
    box(0.155, 0.028, 0.024, gold, 0, -0.385, 0.188, chest);
    lathe(
      [
        [0.085, 0.66],
        [0.11, 0.7],
        [0.082, 0.75],
      ],
      steelD,
      chest,
    );
    box(0.09, 0.11, 0.06, leatherD, -0.19, -0.03, 0.09, chest);
  },
  kopf(h) {
    h.scale.setScalar(0.86);
    lathe(
      [
        [0.118, -0.09],
        [0.13, 0],
        [0.128, 0.07],
        [0.104, 0.14],
        [0.05, 0.185],
        [0, 0.195],
      ],
      steel,
      h,
      0,
      0,
      0,
      1,
      1.1,
    );
    band(0.129, 0.014, gold, 0.065, h, 1.1);
    box(0.19, 0.022, 0.02, dark, 0, 0.028, 0.138, h);
    box(0.022, 0.14, 0.022, gold, 0, 0.0, 0.146, h);
    [-1, 1].forEach((s) => {
      const c = box(0.055, 0.12, 0.03, steelD, s * 0.082, -0.05, 0.11, h);
      c.rotation.y = s * 0.5;
      cone(0.03, 0.17, bone, s * 0.155, 0.1, -0.01, h, -0.3, -s * 0.95);
      for (let k = 0; k < 3; k++) box(0.008, 0.045, 0.008, dark, s * (0.035 + k * 0.022), -0.045, 0.138 - k * 0.012, h);
    });
    for (let k = 0; k < 6; k++) {
      const f = ball(0.035, red, 0, 0.2 + Math.sin(k * 0.6) * 0.035, 0.07 - k * 0.055, h, 0.6, 1.3, 1.2);
    }
  },
  arm({ arm: a }) {
    lathe(
      [
        [0.062, -0.3],
        [0.072, -0.2],
        [0.088, -0.08],
        [0, -0.06],
      ],
      steelD,
      a[1],
    );
    band(0.07, 0.012, gold, -0.27, a[1]);
    ball(0.062, steel, 0, 0, -0.01, a[1]);
    cone(0.025, 0.07, steel, 0, 0, -0.08, a[1], -Math.PI / 2);
    hand(a[2], leatherD, 0.055);
  },
  waffe(w) {
    const bl = plain(0xbfc6d2, 0.85, 0.25),
      len = 0.84;
    box(0.078, len, 0.02, bl, 0, 0.11 + len / 2, 0, w);
    box(0.02, len * 0.85, 0.026, steelD, 0, 0.11 + len * 0.45, 0, w);
    cone(0.055, 0.16, bl, 0, 0.19 + len, 0, w).scale.z = 0.3;
    box(0.27, 0.04, 0.055, gold, 0, 0.1, 0, w);
    [-1, 1].forEach((s) => ball(0.028, gold, s * 0.14, 0.1, 0, w));
    cyl(0.026, 0.026, 0.18, leatherD, 0, 0, 0, w);
    ball(0.038, gold, 0, -0.11, 0, w);
  },
  extras({ chest, arms }) {
    [-1, 1].forEach((s) => {
      for (let k = 0; k < 3; k++) {
        const p = ball(
          0.105 - k * 0.01,
          k % 2 ? steelD : steel,
          s * (0.25 + k * 0.028),
          0.645 - k * 0.06,
          0,
          chest,
          1.05,
          0.55,
          1.1,
        );
        p.rotation.z = -s * (0.35 + k * 0.2);
      }
      ball(0.022, gold, s * 0.26, 0.7, 0.07, chest);
      cone(0.022, 0.07, steel, s * 0.3, 0.7, 0, chest, 0, -s * 0.8);
    });
    const g2 = new T.CylinderGeometry(0.16, 0.32, 1.2, 28, 8, true, Math.PI * 0.6, Math.PI * 0.8),
      v = g2.attributes.position;
    for (let i = 0; i < v.count; i++) {
      const x = v.getX(i),
        y = v.getY(i),
        z = v.getZ(i),
        a = Math.atan2(x, z),
        low = 0.5 - y / 1.2,
        f = 1 + Math.sin(a * 14) * 0.09 * low;
      v.setXYZ(i, x * f, y + (y < -0.55 ? Math.sin(a * 23) * 0.045 : 0), z * f);
    }
    g2.computeVertexNormals();
    const cape = mesh(g2, plain(0x470b0a, 0, 1), 0, 0.06, -0.015, chest);
    cape.material.side = T.DoubleSide;
    const sh = joint(arms[1][2], 0.085, 0.07, 0.02),
      kite = new T.Shape();
    kite.moveTo(-0.24, 0.26);
    kite.quadraticCurveTo(0, 0.33, 0.24, 0.26);
    kite.quadraticCurveTo(0.23, -0.08, 0, -0.42);
    kite.quadraticCurveTo(-0.23, -0.08, -0.24, 0.26);
    const d = joint(sh, 0, 0, 0);
    d.rotation.y = Math.PI / 2;
    d.scale.setScalar(0.78);
    const ex = (sc, dp, m, z) => {
      const o = mesh(new T.ExtrudeGeometry(kite, { depth: dp, bevelEnabled: false }), m, 0, 0, z, d);
      o.scale.set(sc, sc, 1);
    };
    ex(1, 0.035, steel, -0.018);
    ex(0.85, 0.012, red, 0.017);
    box(0.04, 0.42, 0.014, gold, 0, -0.02, 0.035, d);
    box(0.25, 0.04, 0.014, gold, 0, 0.09, 0.035, d);
    ball(0.055, gold, 0, 0.09, 0.045, d, 1, 1, 0.6);
  },
};
