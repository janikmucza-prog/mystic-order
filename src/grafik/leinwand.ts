// Vorzeichnen in eigene Leinwände und kleine Formen.
export function backe(w: number, h: number, male: (g: CanvasRenderingContext2D) => void, k = 1.5): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(w * k);
  cv.height = Math.ceil(h * k);
  const g = cv.getContext('2d')!;
  g.scale(k, k);
  male(g);
  return cv;
}

export function oval(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  farbe: string | CanvasGradient,
) {
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, 7);
  g.fillStyle = farbe;
  g.fill();
}

export function linie(
  g: CanvasRenderingContext2D,
  a: number,
  b: number,
  c: number,
  d: number,
  farbe: string,
  breite: number,
) {
  g.beginPath();
  g.moveTo(a, b);
  g.lineTo(c, d);
  g.strokeStyle = farbe;
  g.lineWidth = breite;
  g.lineCap = 'round';
  g.stroke();
}

// Weicher Lichtfleck mit Farbverlauf, als Bild zum Wiederverwenden.
export const fleck = (stopps: [number, string][]): HTMLCanvasElement =>
  backe(128, 128, (g) => {
    const q = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [p, f] of stopps) q.addColorStop(p, f);
    g.fillStyle = q;
    g.fillRect(0, 0, 128, 128);
  });
