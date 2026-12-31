// Setzt eine Figur an ihren Platz: Schatten, Blickrichtung, Bild, Lebensbalken.
import klassen from '../../data/klassen.json';
import { iso } from '../core/iso';
import type { Punkt } from '../core/mathe';
import { artVon } from '../entities/monster';
import type { Monster, Spielstand, Wesen } from '../entities/typen';
import { sprite, type FigurArt } from './figuren/sprites';
import { oval } from './leinwand';

// Position zwischen letztem und aktuellem Takt
export const zwischen = (w: { x: number; y: number; vx: number; vy: number }, a: number): Punkt => ({
  x: w.vx + (w.x - w.vx) * a,
  y: w.vy + (w.y - w.vy) * a,
});

function stelle(g: CanvasRenderingContext2D, w: Wesen, art: FigurArt, p: Punkt, t: number, schlag: number) {
  const [x, y] = iso(p.x, p.y);
  const laeuft = Math.hypot(w.x - w.vx, w.y - w.vy) > 0.002;
  const richtung = ((Math.round((w.blick / 6.283) * 8) % 8) + 8) % 8;
  const schritt = laeuft && !schlag ? Math.floor(t * 11 + w.x) % 8 : -1;
  oval(g, x, y, art === 'krustentraeger' ? 34 : 24, art === 'krustentraeger' ? 17 : 11, 'rgba(6,10,12,.55)');
  g.drawImage(sprite(art, richtung, schritt, schlag), x - 94, y - 140, 188, 188);
  return [x, y];
}

export function zeichneHeld(g: CanvasRenderingContext2D, s: Spielstand, a: number, t: number) {
  const { held } = s;
  const dauer = klassen[s.klasse].angriff.animation;
  const schlag = held.schlag > 0 ? Math.max(1, Math.min(6, Math.ceil((held.schlag / dauer) * 6))) : 0;
  const p = zwischen(held, a);
  const [x, y] = iso(p.x, p.y);
  if (s.grundton) {
    g.strokeStyle = `rgba(240,165,49,${0.3 + Math.sin(t * 4) * 0.12})`;
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(x, y, 44, 22, 0, 0, 7);
    g.stroke();
  }
  if (s.tot) g.globalAlpha = 0.35;
  stelle(g, held, 'glockenschmied', p, t, schlag);
  g.globalAlpha = 1;
}

export function zeichneMonster(g: CanvasRenderingContext2D, s: Spielstand, m: Monster, a: number, t: number) {
  const art = artVon(m).angriff;
  const schlag = m.ausholen > 0 ? 6 : m.pause > art.pause - 0.2 ? 2 : 0;
  const p = zwischen(m, a);
  if (s.befehl.art === 'angriff' && s.befehl.ziel === m) {
    const [x, y] = iso(p.x, p.y);
    g.strokeStyle = '#D1364A';
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(x, y, 30, 15, 0, 0, 7);
    g.stroke();
  }
  const bildArt = m.art as FigurArt;
  const [x, y] = stelle(g, m, bildArt, p, t, schlag);
  if (m.blitzt > 0) {
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.6;
    stelle(g, m, bildArt, p, t, schlag);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  }
  if (m.leben < m.maxLeben) {
    const h = m.art === 'krustentraeger' ? 128 : m.art === 'solekriecher' ? 72 : 112;
    g.fillStyle = '#0B1518cc';
    g.fillRect(x - 21, y - h, 42, 6);
    g.fillStyle = '#D1364A';
    g.fillRect(x - 20, y - h + 1, (40 * m.leben) / m.maxLeben, 4);
  }
}
