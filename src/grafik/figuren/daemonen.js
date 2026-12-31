// Brocken und Kobold.
import { T, mat, plain, hide, glow, mesh, cyl, ball, box, lathe, cone, band, hand } from './werkzeug.js';

const leather = mat(0x3a2616),
  leatherD = mat(0x1f140c),
  bone = mat(0xb4a382),
  horn = mat(0x2a2118, 0, 0.5),
  iron = plain(0x3c3530, 0.65, 0.55),
  steelD = plain(0x42464f, 0.7, 0.45),
  dark = plain(0x070504);

// Gemeinsamer Bau beider Dämonen; brute schaltet zwischen Brocken und Kobold.
function daemon(brute, skin, belly) {
  return {
    stoffe: () => ({ oberschenkel: brute ? leather : skin, unterschenkel: skin, oberarm: skin, unterarm: skin }),
    fuss({ bein: l }) {
      const f = l[2];
      ball(brute ? 0.12 : 0.072, skin, 0, 0.005, 0.05, f, 1, 0.62, 1.5);
      for (let k = -1; k < 2; k++) cone(0.018, 0.07, horn, k * 0.045, -0.01, brute ? 0.23 : 0.16, f, Math.PI / 2);
      if (brute) {
        band(0.1, 0.022, iron, 0.08, f);
        band(0.108, 0.018, leatherD, -0.18, l[1]);
      }
    },
    rumpf(chest) {
      const k = brute ? 1.5 : 0.86;
      lathe(
        [
          [0, 0.0],
          [0.14 * k, 0.0],
          [0.15 * k, 0.12],
          [0.19 * k, 0.28],
          [0.27 * k, 0.48],
          [0.25 * k, 0.6],
          [0.14 * k, 0.7],
          [0, 0.71],
        ],
        skin,
        chest,
        0,
        0,
        0,
        1.08,
        0.74,
        24,
      );
      [-1, 1].forEach((s) => ball(0.12 * k, skin, s * 0.11 * k, 0.5, 0.11 * k, chest, 1.15, 0.8, 0.55));
      ball(0.14 * k, belly, 0, 0.2, 0.07 * k, chest, 1, 1.25, 0.62);
      ball(0.17 * k, skin, 0, 0.54, -0.08 * k, chest, 1.3, 0.8, 0.9);
      for (let n = 0; n < 5; n++)
        cone(0.028 * k, 0.13 * k, horn, 0, 0.2 + n * 0.11, -(0.13 + n * 0.022) * k, chest, -1.9);
      band(0.165 * k, 0.03, leatherD, 0.03, chest, 0.76);
      [0, 1, 2].forEach((n) => {
        const f = box(0.13 * k, 0.24, 0.02, leather, (n - 1) * 0.09 * k, -0.11, 0.13 * k, chest);
        f.rotation.set(-0.08, 0, (n - 1) * 0.12);
      });
      if (brute) {
        const st = box(0.08, 0.82, 0.035, leatherD, 0, 0.37, 0.245, chest);
        st.rotation.z = -0.72;
        ball(0.075, bone, 0, 0.37, 0.28, chest, 1, 1.1, 0.7);
        [-1, 1].forEach((s) => ball(0.018, dark, s * 0.028, 0.38, 0.335, chest));
      }
    },
    kopf(h) {
      cyl(brute ? 0.11 : 0.055, brute ? 0.15 : 0.07, 0.14, skin, 0, -0.08, -0.04, h);
      const k = brute ? 1.18 : 1;
      ball(0.13 * k, skin, 0, 0.02, 0, h, 1, 0.95, 1.05);
      box(0.19 * k, 0.045, 0.06, skin, 0, 0.05, 0.11 * k, h);
      ball(0.085 * k, skin, 0, -0.07, 0.07 * k, h, 1.25, 0.75, 1);
      box(0.12 * k, 0.022, 0.02, dark, 0, -0.055, 0.15 * k, h);
      ball(0.03 * k, skin, 0, -0.01, 0.135 * k, h);
      [-1, 1].forEach((s) => {
        mesh(new T.SphereGeometry(0.019, 8, 6), glow(0xffb020), s * 0.052 * k, 0.022, 0.122 * k, h);
        cone(
          0.018,
          brute ? 0.11 : 0.05,
          bone,
          s * 0.055 * k,
          brute ? -0.045 : -0.06,
          0.15 * k,
          h,
          brute ? 0.15 : Math.PI,
        );
        cone(0.04, 0.16, horn, s * 0.12 * k, 0.12, -0.01, h, 0, -s * 0.75);
        cone(0.024, 0.13, horn, s * 0.19 * k, 0.22, 0.01, h, 0.25, -s * 0.05);
        const ear = cone(0.04, 0.17, skin, s * 0.16 * k, 0, -0.02, h, 0, -s * 1.45);
        ear.scale.z = 0.35;
      });
    },
    arm({ arm: a }) {
      hand(a[2], skin, brute ? 0.1 : 0.05, horn);
      if (brute) {
        band(0.095, 0.03, iron, -0.29, a[1]);
        for (let k = 0; k < 5; k++)
          cone(
            0.018,
            0.06,
            iron,
            Math.sin(k * 1.26) * 0.12,
            -0.29,
            Math.cos(k * 1.26) * 0.12,
            a[1],
            Math.cos(k * 1.26) * 1.57,
            -Math.sin(k * 1.26) * 1.57,
          );
      }
    },
  };
}

export const brocken = {
  ...daemon(true, hide(0x565c42), hide(0x6f6a4c)),
  masse: {
    huefte: 0.92,
    beinAbstand: 0.19,
    beinDicke: [0.135, 0.1],
    neigung: 0.24,
    kopf: [0.76, 0.17],
    schulter: 0.45,
    armLaenge: [0.38, 0.38],
    armDicke: [0.13, 0.11],
    armWinkel: 0.36,
    groesse: 1.16,
  },
  waffe(w) {
    cyl(0.04, 0.05, 1.0, leatherD, 0, 0.35, 0, w);
    [0.0, 0.1, 0.2].forEach((y) => band(0.05, 0.012, leather, y, w));
    lathe(
      [
        [0, 0.72],
        [0.13, 0.74],
        [0.17, 0.86],
        [0.14, 1.02],
        [0, 1.04],
      ],
      iron,
      w,
      0,
      0,
      0,
      1,
      1,
      8,
    );
    for (let k = 0; k < 6; k++)
      cone(
        0.035,
        0.13,
        steelD,
        Math.sin(k * 1.05) * 0.19,
        0.88,
        Math.cos(k * 1.05) * 0.19,
        w,
        Math.cos(k * 1.05) * 1.57,
        -Math.sin(k * 1.05) * 1.57,
      );
  },
  extras() {},
};

const koboldHaut = hide(0x6e2417);
export const kobold = {
  ...daemon(false, koboldHaut, hide(0x86402a)),
  masse: {
    huefte: 0.92,
    beinAbstand: 0.12,
    beinDicke: [0.09, 0.062],
    neigung: 0.34,
    kopf: [0.77, 0.11],
    schulter: 0.24,
    armLaenge: [0.33, 0.31],
    armDicke: [0.062, 0.048],
    armWinkel: 0.17,
    groesse: 0.8,
  },
  waffe(w) {
    cyl(0.02, 0.025, 0.34, leatherD, 0, 0.14, 0, w);
    const b = box(0.11, 0.3, 0.015, iron, 0.025, 0.44, 0, w);
    b.rotation.z = -0.1;
    cone(0.055, 0.12, iron, 0.03, 0.64, 0, w).scale.z = 0.25;
  },
  extras({ body }) {
    const skin = koboldHaut;
    let px = 0,
      py = -0.02,
      pz = -0.1;
    for (let k = 0; k < 9; k++) {
      ball(0.042 - k * 0.0035, skin, px, py, pz, body);
      pz -= 0.07;
      py -= 0.05 - k * 0.012;
      px += Math.sin(k * 0.5) * 0.02;
    }
    cone(0.045, 0.11, horn, px, py, pz, body, -1.3);
  },
};
