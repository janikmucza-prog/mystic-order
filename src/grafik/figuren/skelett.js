// Skelettkrieger.
import { T, mat, plain, mesh, cyl, ball, box, joint, cone, band, hand, skull } from './werkzeug.js';

const bone = mat(0xb4a382),
  leatherD = mat(0x1f140c),
  iron = plain(0x3c3530, 0.65, 0.55),
  gold = plain(0x9a7632, 0.8, 0.35),
  dark = plain(0x070504);

export const skelett = {
  masse: {
    huefte: 0.92,
    beinAbstand: 0.1,
    beinDicke: [0.033, 0.028],
    neigung: 0.03,
    kopf: [0.83, 0.015],
    schulter: 0.235,
    armLaenge: [0.33, 0.31],
    armDicke: [0.028, 0.024],
    armWinkel: 0.17,
    groesse: 1,
  },
  stoffe: () => ({ oberschenkel: bone, unterschenkel: bone, oberarm: bone, unterarm: bone }),
  fuss({ bein: l }) {
    const f = l[2];
    box(0.075, 0.04, 0.19, bone, 0, -0.015, 0.06, f);
    for (let k = -1; k < 2; k++) box(0.018, 0.025, 0.07, bone, k * 0.028, -0.02, 0.18, f);
  },
  rumpf(chest) {
    for (let k = 0; k < 9; k++) ball(0.032, bone, 0, 0.07 + k * 0.07, -0.055, chest, 1, 0.75, 1);
    for (let k = 0; k < 6; k++) {
      const r = 0.11 + Math.sin(((k + 1) / 7) * 3.14) * 0.075;
      [0, 1].forEach((n) => {
        const t = mesh(new T.TorusGeometry(r, 0.015, 6, 16, 2.75), bone, 0, 0.3 + k * 0.062, 0.005, chest);
        t.rotation.set(Math.PI / 2 + 0.16, 0, n ? 1.75 : -1.36);
        t.scale.y = 0.78;
      });
    }
    box(0.028, 0.27, 0.022, bone, 0, 0.46, 0.14, chest);
    [-1, 1].forEach((s) => {
      const c = cyl(0.019, 0.019, 0.24, bone, s * 0.12, 0.65, 0.04, chest);
      c.rotation.z = Math.PI / 2 - s * 0.12;
      ball(0.085, bone, s * 0.085, 0.02, 0, chest, 1, 0.75, 0.42).rotation.z = s * 0.6;
    });
    ball(0.05, bone, 0, -0.01, 0, chest);
    const rag = box(0.19, 0.3, 0.012, mat(0x2c2318), 0, -0.16, 0.1, chest);
    rag.rotation.z = 0.08;
    band(0.14, 0.022, leatherD, 0.03, chest, 0.7);
    const pd = ball(0.11, iron, -0.26, 0.66, 0, chest, 1.1, 0.7, 1.1);
    cone(0.025, 0.11, iron, -0.31, 0.73, 0, chest, 0, 0.7);
    const st = box(0.035, 0.56, 0.025, leatherD, 0.01, 0.38, 0.165, chest);
    st.rotation.z = 0.62;
  },
  kopf(h) {
    cyl(0.028, 0.03, 0.14, bone, 0, -0.11, -0.02, h);
    skull(h, bone, dark, 0x7fd0ff);
    ball(0.118, iron, 0, 0.1, -0.025, h, 1.02, 0.55, 1.12);
    band(0.117, 0.01, leatherD, 0.095, h, 1.1, 0, -0.02);
  },
  arm({ arm: a }) {
    hand(a[2], bone, 0.038);
  },
  waffe(w) {
    const bl = mat(0x6b4c38, 0.55, 0.65),
      len = 0.66;
    box(0.078, len, 0.02, bl, 0, 0.11 + len / 2, 0, w);
    box(0.02, len * 0.85, 0.026, iron, 0, 0.11 + len * 0.45, 0, w);
    cone(0.055, 0.16, bl, 0, 0.19 + len, 0, w).scale.z = 0.3;
    box(0.27, 0.04, 0.055, gold, 0, 0.1, 0, w);
    [-1, 1].forEach((s) => ball(0.028, gold, s * 0.14, 0.1, 0, w));
    cyl(0.026, 0.026, 0.18, leatherD, 0, 0, 0, w);
    ball(0.038, gold, 0, -0.11, 0, w);
  },
  extras({ arms }) {
    const sh = joint(arms[1][2], 0.06, 0.05, 0),
      o = cyl(0.21, 0.21, 0.035, mat(0x3a2a1a), 0, 0, 0, sh);
    o.rotation.z = Math.PI / 2;
    const r = mesh(new T.TorusGeometry(0.21, 0.018, 6, 24, 5.1), iron, 0.01, 0, 0, sh);
    r.rotation.y = Math.PI / 2;
    ball(0.05, iron, 0.035, 0, 0, sh);
  },
};
