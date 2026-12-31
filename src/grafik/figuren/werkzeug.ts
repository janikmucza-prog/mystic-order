// Bausteine für alle Modelle: Materialien, Grundkörper, Glieder.
import * as T from 'three';
import { textur } from '../texturen';

export { T };
export type Teil = T.Object3D;
type Mat = T.Material;

const koernung = new T.CanvasTexture(textur(128, { farbe: [215, 208, 196], relief: 1.4, flecken: 0.5 }));
koernung.wrapS = koernung.wrapT = T.RepeatWrapping;

// Matte Flächen bekommen Körnung, Metall bleibt glatter.
export const mat = (c: number, metall = 0, rau = 0.85) =>
  new T.MeshStandardMaterial({
    color: new T.Color(c).convertSRGBToLinear(),
    metalness: metall,
    roughness: rau,
    map: metall > 0.4 ? null : koernung,
    bumpMap: koernung,
    bumpScale: metall > 0.4 ? 0.004 : 0.012,
  });
export const glut = (c: number) => new T.MeshBasicMaterial({ color: c });

export function netz(geo: T.BufferGeometry, m: Mat, x: number, y: number, z: number, p: Teil): T.Mesh {
  const o = new T.Mesh(geo, m);
  o.position.set(x, y, z);
  p.add(o);
  return o;
}
export const zylinder = (a: number, b: number, h: number, m: Mat, x: number, y: number, z: number, p: Teil) =>
  netz(new T.CylinderGeometry(a, b, h, 12), m, x, y, z, p);
export const kugel = (r: number, m: Mat, x: number, y: number, z: number, p: Teil, sx = 1, sy = 1, sz = 1) => {
  const o = netz(new T.SphereGeometry(r, 16, 12), m, x, y, z, p);
  o.scale.set(sx, sy, sz);
  return o;
};
export const quader = (w: number, h: number, d: number, m: Mat, x: number, y: number, z: number, p: Teil) =>
  netz(new T.BoxGeometry(w, h, d), m, x, y, z, p);
export const kegel = (r: number, h: number, m: Mat, x: number, y: number, z: number, p: Teil, rx = 0, rz = 0) => {
  const o = netz(new T.ConeGeometry(r, h, 8), m, x, y, z, p);
  o.rotation.set(rx, 0, rz);
  return o;
};
export const ring = (r: number, t: number, m: Mat, y: number, p: Teil, sz = 1, x = 0, z = 0) => {
  const o = netz(new T.TorusGeometry(r, t, 8, 24), m, x, y, z, p);
  o.rotation.x = Math.PI / 2;
  o.scale.y = sz;
  return o;
};
export const brocken = (r: number, m: Mat, x: number, y: number, z: number, p: Teil) =>
  netz(new T.DodecahedronGeometry(r), m, x, y, z, p);
export function gelenk(p: Teil, x: number, y: number, z: number): T.Group {
  const o = new T.Group();
  o.position.set(x, y, z);
  p.add(o);
  return o;
}
// Drehkörper aus einem Profil [Radius, Höhe]
export function dreh(profil: number[][], m: Mat, p: Teil, x = 0, y = 0, z = 0, sx = 1, sz = 1, seiten = 20) {
  const punkte = profil.map(([a, b]) => new T.Vector2(a, b));
  const o = netz(new T.LatheGeometry(punkte, seiten), m, x, y, z, p);
  o.scale.set(sx, 1, sz);
  return o;
}
// Glied mit Muskelprofil, Gelenk und Endknoten
export function glied(p: Teil, ort: number[], laenge: number[], dicke: number[], oben: Mat, unten: Mat): T.Group[] {
  const a = gelenk(p, ort[0], ort[1], ort[2]);
  const profil = (r: number, l: number, b: number) =>
    [
      [0, 0.02],
      [r * 0.85, 0],
      [r * b, -l * 0.28],
      [r * 0.95, -l * 0.55],
      [r * 0.68, -l * 0.88],
      [r * 0.72, -l],
      [0, -l - 0.01],
    ].reverse();
  dreh(profil(dicke[0], laenge[0], 1.18), oben, a);
  const b = gelenk(a, 0, -laenge[0], 0);
  kugel(dicke[0] * 0.74, oben, 0, 0, 0, b);
  dreh(profil(dicke[1], laenge[1], 1.22), unten, b);
  return [a, b, gelenk(b, 0, -laenge[1], 0)];
}
export function hand(p: Teil, m: Mat, r: number, klaue?: Mat) {
  kugel(r, m, 0, -r * 0.7, 0, p, 0.85, 1.15, 1);
  for (let k = -1; k < 2; k++) {
    const f = zylinder(r * 0.22, r * 0.18, r * 1.1, m, k * r * 0.45, -r * 1.7, r * 0.25, p);
    f.rotation.x = -0.5;
    if (klaue) kegel(r * 0.2, r * 1.1, klaue, k * r * 0.45, -r * 2.5, r * 0.55, p, Math.PI - 0.6);
  }
}
