// Leuchtende Bahn zwischen zwei Punkten, die schnell verlischt: Strahlen, Ranken und überspringende Blitze.
import { iso } from '../kern/leinwand.js';

const DAUER = 0.4; // Anteil der Effektzeit
const HOCH = 40; // Bildpunkte über dem Boden

// f.zu: Endpunkt auf der Karte, f.farbe: 'r,g,b'
export function zeichneStrahl(g, f, x, y) {
  const p = 1 - f.t / DAUER;
  if (p <= 0) return;
  const [a, b] = iso(f.zu.x, f.zu.y);
  g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round';
  for (const [breite, farbe, kraft] of [
    [22, f.farbe, 0.16],
    [9, f.farbe, 0.4],
    [3, '255,250,240', 0.8],
  ]) {
    g.strokeStyle = `rgba(${farbe},${kraft * p})`;
    g.lineWidth = breite * (0.4 + p * 0.6);
    g.beginPath();
    g.moveTo(x, y - HOCH);
    g.lineTo(a, b - HOCH);
    g.stroke();
  }
  g.globalCompositeOperation = 'source-over';
}
