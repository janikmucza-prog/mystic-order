// Gemeinsame Maße, Stoffe und einfache Kleidungsteile der sechs Klassen.
import { plain, ball, box, lathe, band } from '../werkzeug.js';
import { werkstoff as mat } from '../koerperteile.js';

export const masse = (mehr = {}) => ({
  huefte: 0.98,
  beinAbstand: 0.11,
  beinDicke: [0.085, 0.06],
  neigung: 0.02,
  kopf: [0.83, 0.02],
  schulter: 0.225,
  armLaenge: [0.31, 0.28],
  armDicke: [0.055, 0.044],
  armWinkel: 0.16,
  groesse: 1,
  ...mehr,
});

export const leder = mat(0x5a3d27, 0, 0.7, 'leder'),
  lederD = mat(0x33221a, 0, 0.75, 'leder'),
  eisen = mat(0x80848a, 0.7, 0.42, 'eisen'),
  eisenD = mat(0x4a4d52, 0.65, 0.5, 'eisen'),
  bronze = mat(0xb58344, 0.7, 0.4, 'bronze'),
  bronzeD = mat(0x6e4d27, 0.65, 0.5, 'bronze'),
  knochen = mat(0xb4a382),
  dunkel = plain(0x070606);

export function stiefel({ bein: l }, stoff = lederD, besatz = leder) {
  lathe(
    [
      [0, -0.44],
      [0.062, -0.43],
      [0.066, -0.3],
      [0.082, -0.13],
      [0.088, -0.08],
      [0, -0.07],
    ],
    stoff,
    l[1],
  );
  band(0.084, 0.014, besatz, -0.095, l[1]);
  band(0.07, 0.009, besatz, -0.27, l[1]);
  box(0.105, 0.075, 0.17, stoff, 0, 0.0, 0.03, l[2]);
  ball(0.06, stoff, 0, -0.005, 0.13, l[2], 0.95, 0.68, 1.3);
}

export const torso = (p, stoff, b = 1, t = 0.62) =>
  lathe(
    [
      [0, -0.04],
      [0.165, -0.04],
      [0.15, 0.1],
      [0.18, 0.28],
      [0.222, 0.46],
      [0.222, 0.56],
      [0.15, 0.645],
      [0.07, 0.69],
      [0, 0.69],
    ],
    stoff,
    p,
    0,
    0,
    0,
    b,
    t,
    32,
  );
