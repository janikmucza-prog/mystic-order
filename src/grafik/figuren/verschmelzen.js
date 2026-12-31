// Fasst starre Teile eines Gelenks mit gleichem Stoff zu einem Netz zusammen, damit das iPad weniger zeichnen muss.
import { T } from './werkzeug.js';

function vereine(teile) {
  const geos = teile.map((o) => {
    o.updateMatrix();
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    return g.applyMatrix4(o.matrix);
  });
  const aus = new T.BufferGeometry(),
    zahl = geos.reduce((n, g) => n + g.attributes.position.count, 0);
  [
    ['position', 3, 0],
    ['normal', 3, 0],
    ['uv', 2, 0],
    ['color', 3, 1],
  ].forEach(([name, breite, ersatz]) => {
    const f = new Float32Array(zahl * breite).fill(ersatz);
    let ort = 0;
    geos.forEach((g) => {
      if (g.attributes[name]) f.set(g.attributes[name].array, ort);
      ort += g.attributes.position.count * breite;
    });
    aus.setAttribute(name, new T.BufferAttribute(f, breite));
  });
  return aus;
}

export function verschmelze(wurzel) {
  const gruppen = [];
  wurzel.traverse((o) => o.isGroup && gruppen.push(o));
  gruppen.forEach((g) => {
    const nachStoff = new Map();
    g.children
      .filter((o) => o.isMesh && !o.children.length && !o.name)
      .forEach((o) => nachStoff.set(o.material, [...(nachStoff.get(o.material) || []), o]));
    nachStoff.forEach((teile, stoff) => {
      if (teile.length < 2) return;
      g.add(new T.Mesh(vereine(teile), stoff));
      teile.forEach((o) => g.remove(o));
    });
  });
  return wurzel;
}
