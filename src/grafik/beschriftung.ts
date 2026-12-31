// Namen der Beute und aufsteigende Zahlen. Merkt sich die Schilder für das Antippen.
import { iso } from '../core/iso';
import type { Beute, Qualitaet, Schwebetext } from '../entities/typen';
import { linie, oval } from './leinwand';

export const FARBE: Record<Qualitaet, string> = { normal: '#E3DCC8', magisch: '#8fb4ff', selten: '#e8d26a' };
const ZEICHEN: Record<Qualitaet, string> = { normal: '', magisch: '● ', selten: '◆ ' };

export const schilder = new Map<Beute, [number, number, number, number]>();

export function zeichneBeute(g: CanvasRenderingContext2D, beute: Beute[]) {
  schilder.clear();
  g.textAlign = 'center';
  g.font = 'bold 15px Palatino,Georgia,serif';
  for (const b of beute) {
    const [x, y] = iso(b.x, b.y);
    const q = b.item?.qualitaet ?? 'normal';
    const farbe = b.gold !== undefined ? '#F0A531' : FARBE[q];
    oval(g, x, y, 7, 4, farbe);
    if (q === 'selten') linie(g, x, y - 4, x, y - 120, 'rgba(232,210,106,.5)', 2);
    const name = b.item ? ZEICHEN[q] + b.item.name : `${b.gold} Gold`;
    const w = g.measureText(name).width + 18;
    let ly = y - 34;
    const belegt = () =>
      [...schilder.values()].some(
        (p) => x - w / 2 < p[0] + p[2] && x + w / 2 > p[0] && ly < p[1] + 27 && ly + 27 > p[1],
      );
    while (belegt()) ly -= 27;
    const schild: [number, number, number, number] = [x - w / 2, ly, w, 25];
    schilder.set(b, schild);
    g.fillStyle = 'rgba(11,21,24,.88)';
    g.fillRect(...schild);
    g.fillStyle = farbe;
    g.fillText(name, x, ly + 18);
  }
}

export function zeichneTexte(g: CanvasRenderingContext2D, texte: Schwebetext[]) {
  g.textAlign = 'center';
  g.font = 'bold 19px Palatino,Georgia,serif';
  g.lineWidth = 3;
  g.strokeStyle = '#0B1518';
  for (const n of texte) {
    const [x, y] = iso(n.x, n.y);
    g.globalAlpha = Math.max(0, Math.min(1, n.t * 1.5));
    g.strokeText(n.text, x, y - 80 - (1 - n.t) * 34);
    g.fillStyle = n.farbe;
    g.fillText(n.text, x, y - 80 - (1 - n.t) * 34);
  }
  g.globalAlpha = 1;
}
