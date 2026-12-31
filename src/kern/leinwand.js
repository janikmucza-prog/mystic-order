// Zeichenflächen: vorzeichnen (backe) und kleine Formen.
export const ISO_B = 88; // Kachelbreite
export const ISO_H = 44; // Kachelhöhe

export const iso = (x, y) => [((x - y) * ISO_B) / 2, ((x + y) * ISO_H) / 2];

// Zeichnet einmal in eine eigene Leinwand, die danach nur noch eingesetzt wird.
export function backe(w, h, male, k = 1.5) {
  const cv = document.createElement('canvas');
  cv.width = w * k;
  cv.height = h * k;
  const g = cv.getContext('2d');
  g.scale(k, k);
  male(g);
  return cv;
}

export function vieleck(g, punkte, farbe) {
  g.beginPath();
  punkte.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
  g.closePath();
  g.fillStyle = farbe;
  g.fill();
}

export function oval(g, x, y, rx, ry, farbe) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, 7);
  g.fillStyle = farbe;
  g.fill();
}

export function linie(g, a, b, d, e, farbe, breite) {
  g.beginPath();
  g.moveTo(a, b);
  g.lineTo(d, e);
  g.strokeStyle = farbe;
  g.lineWidth = breite;
  g.lineCap = 'round';
  g.stroke();
}
