// Bausteine für alle Modelle: Materialien, Grundkörper, Glieder.
import { rnd } from '../../kern/mathe.js';
import { backe } from '../../kern/leinwand.js';
import { stoneTex } from '../texturen.js';
import { T } from './buehne.js';

export { T };
const grime = new T.CanvasTexture(stoneTex(128, 7, 7, [215, 205, 190]));
grime.wrapS = grime.wrapT = T.RepeatWrapping;
export const mat = (c, m = 0, r = 0.85) =>
  new T.MeshStandardMaterial({
    color: c,
    metalness: m,
    roughness: r,
    map: m > 0.4 ? null : grime,
    bumpMap: grime,
    bumpScale: m > 0.4 ? 0.004 : 0.012,
  });
export const plain = (c, m = 0, r = 0.9) => new T.MeshStandardMaterial({ color: c, metalness: m, roughness: r });
export const hideTex = (() => {
  const t = new T.CanvasTexture(
    backe(
      128,
      128,
      (g) => {
        g.fillStyle = '#ddd';
        g.fillRect(0, 0, 128, 128);
        for (let k = 0; k < 900; k++) {
          const v = 150 + rnd(k, 4) * 105;
          g.fillStyle = `rgba(${v},${v},${v},.5)`;
          g.beginPath();
          g.arc(rnd(k, 1) * 128, rnd(k, 2) * 128, 1 + rnd(k, 3) * 4, 0, 7);
          g.fill();
        }
      },
      1,
    ),
  );
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
})();
export const hide = (c) =>
  new T.MeshStandardMaterial({ color: c, roughness: 0.6, map: hideTex, bumpMap: hideTex, bumpScale: 0.012 });
export const glow = (c) => new T.MeshBasicMaterial({ color: c });
export function mesh(geo, m, x = 0, y = 0, z = 0, p) {
  const o = new T.Mesh(geo, m);
  o.position.set(x, y, z);
  p.add(o);
  return o;
}
export const cyl = (a, b, h, m, x, y, z, p) => mesh(new T.CylinderGeometry(a, b, h, 12), m, x, y, z, p),
  ball = (r, m, x, y, z, p, sx = 1, sy = 1, sz = 1) => {
    const o = mesh(new T.SphereGeometry(r, 16, 12), m, x, y, z, p);
    o.scale.set(sx, sy, sz);
    return o;
  },
  box = (w, h, d, m, x, y, z, p) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z, p);
export const joint = (p, x, y, z) => {
  const o = new T.Group();
  o.position.set(x, y, z);
  p.add(o);
  return o;
};
// Drehkörper aus Profil [Radius, Höhe]
export const lathe = (pts, m, p, x = 0, y = 0, z = 0, sx = 1, sz = 1, seg = 20) => {
  const o = mesh(
    new T.LatheGeometry(
      pts.map((q) => new T.Vector2(q[0], q[1])),
      seg,
    ),
    m,
    x,
    y,
    z,
    p,
  );
  o.scale.set(sx, 1, sz);
  return o;
};
export const cone = (r, h, m, x, y, z, p, rx = 0, rz = 0) => {
  const o = mesh(new T.ConeGeometry(r, h, 10), m, x, y, z, p);
  o.rotation.set(rx, 0, rz);
  return o;
};
export const band = (r, t, m, y, p, sz = 1, x = 0, z = 0) => {
  const o = mesh(new T.TorusGeometry(r, t, 8, 24), m, x, y, z, p);
  o.rotation.x = Math.PI / 2;
  o.scale.y = sz;
  return o;
};
// Glied mit Muskelprofil, Gelenk und Endknoten
export function muscle(p, x, y, z, l1, l2, r1, r2, m1, m2, bony) {
  const a = joint(p, x, y, z),
    prof = (r, l, bulge) =>
      bony
        ? [
            [0, 0],
            [r * 1.5, -0.01],
            [r * 0.7, -0.07],
            [r * 0.6, -l * 0.5],
            [r * 0.7, -l + 0.06],
            [r * 1.3, -l],
            [0, -l - 0.01],
          ]
        : [
            [0, 0.02],
            [r * 0.85, 0],
            [r * bulge, -l * 0.28],
            [r * 0.95, -l * 0.55],
            [r * 0.68, -l * 0.88],
            [r * 0.72, -l],
            [0, -l - 0.01],
          ];
  lathe(prof(r1, l1, 1.18).reverse(), m1, a);
  const b = joint(a, 0, -l1, 0);
  ball(r1 * (bony ? 1.1 : 0.74), m1, 0, 0, 0, b);
  lathe(prof(r2, l2, 1.22).reverse(), m2, b);
  return [a, b, joint(b, 0, -l2, 0)];
}
export function hand(p, m, r, claw) {
  ball(r, m, 0, -r * 0.7, 0, p, 0.85, 1.15, 1);
  for (let k = -1; k < 2; k++) {
    const f = cyl(r * 0.22, r * 0.18, r * 1.1, m, k * r * 0.45, -r * 1.7, r * 0.25, p);
    f.rotation.x = -0.5;
    if (claw) cone(r * 0.18, r * 0.8, claw, k * r * 0.45, -r * 2.4, r * 0.55, p, Math.PI - 0.6);
  }
}
export function skull(h, bone, dark, eye) {
  ball(0.115, bone, 0, 0.055, -0.01, h, 0.98, 1, 1.12);
  ball(0.075, bone, 0, -0.02, 0.05, h, 1.05, 0.85, 0.95);
  box(0.11, 0.04, 0.085, bone, 0, -0.105, 0.045, h);
  for (let k = -2; k < 3; k++) box(0.014, 0.028, 0.012, bone, k * 0.019, -0.078, 0.12, h);
  [-1, 1].forEach((s) => {
    ball(0.033, dark, s * 0.045, 0.022, 0.098, h, 1, 0.9, 0.5);
    mesh(new T.SphereGeometry(0.009, 6, 5), glow(eye), s * 0.045, 0.022, 0.12, h);
    ball(0.028, bone, s * 0.075, -0.028, 0.075, h, 1, 0.6, 0.8);
  });
  cone(0.016, 0.035, dark, 0, -0.025, 0.122, h, Math.PI);
}
