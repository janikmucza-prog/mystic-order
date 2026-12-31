// Bildschirm und Kamera. Einzige Stelle, die zwischen Welt und Bildschirm umrechnet.
import { iso, unIso } from '../core/iso';
import type { Punkt } from '../core/mathe';

export const flaeche = document.getElementById('c') as HTMLCanvasElement;
export const stift = flaeche.getContext('2d')!;

export const sicht = {
  W: 0,
  H: 0,
  Z: 1,
  cx: 0,
  cy: 0,
  folge(p: Punkt) {
    const [x, y] = iso(p.x, p.y);
    this.cx = this.W / 2 - x * this.Z;
    this.cy = (this.H - 40) / 2 - y * this.Z;
  },
  // Liegt ein Weltpunkt im Bild (mit Rand für hohe Figuren)?
  sieht(x: number, y: number) {
    const sx = this.cx + x * this.Z,
      sy = this.cy + y * this.Z;
    return sx > -160 && sx < this.W + 160 && sy > -120 && sy < this.H + 220;
  },
  zurWelt(sx: number, sy: number): [number, number] {
    return [(sx - this.cx) / this.Z, (sy - this.cy) / this.Z];
  },
  zurKachel(sx: number, sy: number): Punkt {
    const [x, y] = unIso(...this.zurWelt(sx, sy));
    return { x, y };
  },
  zumBild(p: Punkt): [number, number] {
    const [x, y] = iso(p.x, p.y);
    return [this.cx + x * this.Z, this.cy + y * this.Z];
  },
};

function passeAn() {
  const d = Math.min(devicePixelRatio || 1, 1.5);
  sicht.W = innerWidth;
  sicht.H = innerHeight;
  sicht.Z = Math.max(0.75, Math.min(sicht.W, sicht.H) / 660);
  Object.assign(flaeche, { width: sicht.W * d, height: sicht.H * d });
  Object.assign(flaeche.style, { width: sicht.W + 'px', height: sicht.H + 'px' });
  stift.setTransform(d, 0, 0, d, 0, 0);
}
addEventListener('resize', passeAn);
passeAn();
