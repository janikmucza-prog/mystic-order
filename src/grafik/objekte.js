// Fässer und Säulen.
import { T, mat, plain, mesh, box, cyl } from './figuren/werkzeug.js';
import { fotografiere } from './figuren/buehne.js';

function prop3(type) {
  const p = new T.Group(),
    wood = mat(0x5a3c22),
    iron = mat(0x44423f, 0.7, 0.55),
    stone = mat(0x6e655a);
  if (type == 'fass') {
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * 6.283,
        st = box(
          0.135,
          0.82,
          0.06,
          plain(k % 3 ? 0x4a2f1a : 0x3a2413),
          Math.sin(a) * 0.29,
          0.42,
          Math.cos(a) * 0.29,
          p,
        );
      st.rotation.y = a;
    }
    [0.12, 0.3, 0.56, 0.74].forEach((y) => {
      const r = mesh(new T.TorusGeometry(0.33, 0.024, 6, 28), iron, 0, y, 0, p);
      r.rotation.x = Math.PI / 2;
    });
    cyl(0.29, 0.29, 0.02, plain(0x2e1e10), 0, 0.8, 0, p);
  } else {
    box(0.72, 0.14, 0.72, stone, 0, 0.07, 0, p);
    box(0.58, 0.1, 0.58, stone, 0, 0.19, 0, p);
    cyl(0.21, 0.25, 1.5, stone, 0, 0.99, 0, p);
    const top = mesh(new T.DodecahedronGeometry(0.23), stone, 0.02, 1.74, 0, p);
    top.scale.y = 0.6;
    const fall = mesh(new T.DodecahedronGeometry(0.2), stone, 0.42, 0.14, 0.3, p);
    fall.rotation.set(1, 0.5, 0.3);
  }
  return p;
}

export const objektBilder = { fass: fotografiere(prop3('fass')), saeule: fotografiere(prop3('saeule')) };
