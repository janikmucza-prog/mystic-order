// Zielhilfe, solange man eine Fähigkeit mit dem Finger ausrichtet: Bahn zum Ziel, Kreis am Ende, Ring um den, den es trifft.
import { zustand } from '../spiel/zustand.js';
import { iso } from '../kern/leinwand.js';

let visier = null; // { ort, ziel }
export const setzeVisier = (neu) => (visier = neu);

export function zeichneVisier(g, t) {
  if (!visier) return;
  const [a, b] = iso(zustand.held.x, zustand.held.y);
  const [x, y] = iso(visier.ort.x, visier.ort.y);
  g.save();
  g.lineCap = 'round';
  g.setLineDash([4, 14]);
  g.lineDashOffset = -t * 40;
  g.strokeStyle = 'rgba(255,225,150,.75)';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(a, b);
  g.lineTo(x, y);
  g.stroke();
  g.setLineDash([]);
  g.lineWidth = 2.5;
  g.beginPath();
  g.ellipse(x, y, 34, 17, 0, 0, 7);
  g.stroke();
  if (visier.ziel) {
    const [p, q] = iso(visier.ziel.x, visier.ziel.y);
    g.strokeStyle = 'rgba(255,90,60,.95)';
    g.lineWidth = 4;
    g.beginPath();
    g.ellipse(p, q, 32 + Math.sin(t * 9) * 3, 16 + Math.sin(t * 9) * 1.5, 0, 0, 7);
    g.stroke();
  }
  g.restore();
}
