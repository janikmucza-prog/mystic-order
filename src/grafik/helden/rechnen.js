// Rechnen mit Richtungen und Lagen. Eine Lage sind zwölf Zahlen: drei Zeilen aus Drehung und Verschiebung.
export const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const minus = (a, b) => plus(a, b, -1);
export const mal = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const punkt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const laenge = (a) => Math.hypot(...a);
export const richtung = (a) => mal(a, 1 / (laenge(a) || 1));
export const ohne = (a, achse) => richtung(plus(a, achse, -punkt(a, achse))); // senkrecht zur Achse

// Bringt einen Ort (w = 1) oder eine Richtung (w = 0) in die Lage
export const lege = (m, p, w = 1, ab = 0) =>
  [0, 4, 8].map((z) => m[ab + z] * p[0] + m[ab + z + 1] * p[1] + m[ab + z + 2] * p[2] + m[ab + z + 3] * w);

// Der Weg zurück: von der Haltung in die Ruhe
export function zurueck(m, p, w = 1) {
  const q = [0, 1, 2].map((i) => p[i] - m[i * 4 + 3] * w);
  return [0, 1, 2].map((s) => m[s] * q[0] + m[4 + s] * q[1] + m[8 + s] * q[2]);
}

// Weiche Normalen eines Netzes
export function normalen(orte, flaechen) {
  const n = new Float32Array(orte.length);
  const ecke = (i) => [orte[i * 3], orte[i * 3 + 1], orte[i * 3 + 2]];
  for (let k = 0; k < flaechen.length; k += 3) {
    const e = [flaechen[k], flaechen[k + 1], flaechen[k + 2]];
    const [a, b, c] = e.map(ecke);
    const q = kreuz(minus(b, a), minus(c, a));
    for (const i of e) for (let s = 0; s < 3; s++) n[i * 3 + s] += q[s];
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    for (let s = 0; s < 3; s++) n[i + s] /= l;
  }
  return n;
}
