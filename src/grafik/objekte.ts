// Gegenstände der Landschaft, einmal aus 3D fotografiert.
import type { ObjektArt } from '../mapgen/karte';
import { fotografiere } from './figuren/buehne';
import { T, mat, glut, netz, quader, zylinder, kegel, ring, brocken, kugel } from './figuren/werkzeug';
import { backe, linie } from './leinwand';

const holz = mat(0x5a4230),
  holzD = mat(0x33261a),
  dach = mat(0x46564e),
  salz = mat(0xd0cab6, 0, 0.55);
const salzD = mat(0x8f8b7c),
  eisen = mat(0x44423f, 0.6, 0.55),
  seil = mat(0x8a7a58),
  bernstein = glut(0xf0a531);

const BAU: Record<Exclude<ObjektArt, 'schilf'> | 'ausgang', (p: T.Group) => void> = {
  pfahlhaus(p) {
    for (const x of [-0.42, 0.42]) for (const z of [-0.36, 0.36]) zylinder(0.05, 0.06, 0.7, holzD, x, 0.35, z, p);
    quader(1.08, 0.08, 0.95, holzD, 0, 0.72, 0, p);
    quader(0.9, 0.72, 0.78, holz, 0, 1.12, 0, p);
    for (let k = 0; k < 6; k++) quader(0.02, 0.72, 0.8, holzD, -0.38 + k * 0.155, 1.12, 0, p);
    const d = kegel(0.82, 0.62, dach, 0, 1.79, 0, p);
    d.rotation.y = Math.PI / 4;
    quader(0.22, 0.4, 0.03, glut(0x17120c), 0.1, 0.98, 0.4, p);
    quader(0.14, 0.14, 0.03, bernstein, -0.24, 1.18, 0.4, p);
    quader(0.3, 0.05, 0.6, salz, 0.25, 1.5, 0.22, p).rotation.x = 0.7;
  },
  pfosten(p) {
    const s = zylinder(0.07, 0.11, 1.1, holzD, 0, 0.5, 0, p);
    s.rotation.z = 0.09;
    ring(0.11, 0.035, seil, 0.8, p, 1, -0.02);
    brocken(0.11, salz, 0.03, 0.08, 0.05, p);
  },
  salzfels(p) {
    for (let k = 0; k < 9; k++) {
      const a = k * 2.3,
        r = k ? 0.12 + (k % 3) * 0.1 : 0;
      const h = k ? 0.3 + (k % 4) * 0.17 : 1.05;
      const c = zylinder(
        0.015,
        0.1 + (k ? 0 : 0.08),
        h,
        k % 3 ? salz : salzD,
        Math.cos(a) * r,
        h / 2,
        Math.sin(a) * r,
        p,
      );
      c.rotation.set(Math.sin(a) * r * 0.9, a, -Math.cos(a) * r * 0.9);
    }
    brocken(0.22, salzD, 0, 0.06, 0, p);
  },
  wrack(p) {
    quader(0.16, 0.1, 1.5, holzD, 0, 0.08, 0, p);
    for (let k = -2; k < 3; k++) {
      const r = netz(
        new T.TorusGeometry(0.46 - Math.abs(k) * 0.05, 0.045, 5, 16, Math.PI * (k === 1 ? 0.55 : 1)),
        k % 2 ? holz : holzD,
        0,
        0.46,
        k * 0.3,
        p,
      );
      r.rotation.z = Math.PI;
    }
    quader(0.07, 1.0, 0.07, holz, 0.02, 0.55, -0.72, p).rotation.x = -0.35;
  },
  reuse(p) {
    for (let k = 0; k < 5; k++) {
      const r = netz(new T.TorusGeometry(0.3 - k * 0.045, 0.016, 5, 18), seil, 0, 0.32, -0.3 + k * 0.17, p);
      r.rotation.x = 0.06;
    }
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 6.283;
      const s = zylinder(0.01, 0.01, 0.74, holzD, Math.cos(a) * 0.2, 0.32 + Math.sin(a) * 0.2, 0.02, p);
      s.rotation.x = Math.PI / 2;
    }
  },
  fass(p) {
    zylinder(0.27, 0.27, 0.72, holz, 0, 0.36, 0, p);
    for (const y of [0.1, 0.32, 0.62]) ring(0.285, 0.022, eisen, y, p);
    kugel(0.2, salz, 0, 0.72, 0, p, 1, 0.45, 1);
  },
  // Ausgang: sechsteiliger Ring, dem das sechste Stück fehlt
  ausgang(p) {
    for (let k = 0; k < 5; k++) {
      const teil = netz(new T.TorusGeometry(0.85, 0.08, 6, 10, 0.9), eisen, 0, 1.05, 0, p);
      teil.rotation.z = k * 1.047 + 1.6;
      const glimm = netz(new T.TorusGeometry(0.85, 0.028, 5, 10, 0.75), bernstein, 0, 1.05, 0.08, p);
      glimm.rotation.z = k * 1.047 + 1.68;
    }
    p.rotation.y = Math.PI / 4;
  },
};

function schilfBild(art: number): HTMLCanvasElement {
  return backe(160, 160, (g) => {
    for (let k = 0; k < 10 + art * 5; k++) {
      const x = 58 + ((k * 37 + art * 11) % (30 + art * 8)),
        y = 114 + ((k * 13) % 12);
      const h = 16 + ((k * 29 + art * 7) % (18 + art * 6)),
        n = ((k % 5) - 2) * 4;
      linie(g, x, y, x + n, y - h, k % 3 ? '#6f7f5c' : '#9a9472', 2);
      if (k % 6 === 0) linie(g, x + n, y - h, x + n, y - h - 7, '#5a3d26', 4);
    }
  });
}

const bilder = new Map<string, HTMLCanvasElement>();

// Bild in 160×160 Weltpunkten, Fußpunkt bei (80, 119).
export function objektBild(art: ObjektArt | 'ausgang', spielart = 0): HTMLCanvasElement {
  const schluessel = art === 'schilf' ? art + spielart : art;
  let bild = bilder.get(schluessel);
  if (!bild) {
    if (art === 'schilf') bild = schilfBild(spielart);
    else {
      const p = new T.Group();
      BAU[art](p);
      bild = fotografiere(p);
    }
    bilder.set(schluessel, bild);
  }
  return bild;
}
