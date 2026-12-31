// Bildschirm und Kamera. Einzige Stelle, die zwischen Welt und Bildschirm umrechnet.
import { iso } from '../kern/leinwand.js';
import { zustand } from '../spiel/zustand.js';

export const flaeche = document.getElementById('c');
export const stift = flaeche.getContext('2d');
const ruhigesBild = matchMedia('(prefers-reduced-motion: reduce)');
export const sicht = {
  W: 0,
  H: 0,
  Z: 1,
  cx: 0,
  cy: 0,
  feinheit: 1.5, // Bildpunkte je Punkt des Schirms, höchstens so viele wie das Gerät hat
  sieht(x, y) {
    const sx = this.cx + x * this.Z;
    const sy = this.cy + y * this.Z;
    return sx > -150 && sx < this.W + 150 && sy > -150 && sy < this.H + 180;
  },
  // Steht der Punkt frei im Bild, also weder am Rand noch hinter der Leiste?
  zeigt(x, y) {
    const [sx, sy] = [this.cx + x * this.Z, this.cy + y * this.Z];
    return sx > 20 && sx < this.W - 20 && sy > 0 && sy < this.H - 92;
  },
  folge() {
    const [x, y] = iso(zustand.held.x, zustand.held.y);
    this.cx = this.W / 2 - x * this.Z;
    this.cy = (this.H - 80) / 2 - y * this.Z;
    this.bebe(zustand.beben);
  },
  // Kurzer Stoß in Schlagrichtung, der schnell ausschwingt
  bebe(beben) {
    if (!beben || ruhigesBild.matches) return;
    const { t, staerke, weg } = beben;
    const s = staerke * Math.exp(-t * 13) * Math.cos(t * 62);
    this.cx += (weg[0] - weg[1]) * s;
    this.cy += ((weg[0] + weg[1]) / 2) * s + Math.sin(t * 81) * s * 0.4;
  },
  zurWelt(sx, sy) {
    return [(sx - this.cx) / this.Z, (sy - this.cy) / this.Z];
  },
};

export function passeAn() {
  const d = Math.min(devicePixelRatio || 1, sicht.feinheit);
  sicht.W = innerWidth;
  sicht.H = innerHeight;
  sicht.Z = Math.max(0.7, Math.min(sicht.W, sicht.H) / 700);
  Object.assign(flaeche, { width: sicht.W * d, height: sicht.H * d });
  Object.assign(flaeche.style, { width: sicht.W + 'px', height: sicht.H + 'px' });
  stift.setTransform(d, 0, 0, d, 0, 0);
}
addEventListener('resize', passeAn);
passeAn();
