// Übersichtskarte wie eine Tuschezeichnung, die sich beim Erkunden selbst zeichnet.
import type { Spielstand } from '../entities/typen';
import { Boden } from '../mapgen/karte';

const cv = document.getElementById('uebersicht') as HTMLCanvasElement;

export const schalteKarte = () => (cv.hidden = !cv.hidden);

export function zeichneUebersicht(s: Spielstand) {
  if (cv.hidden) return;
  const { n, boden, ausgang } = s.karte;
  const K = 4;
  if (cv.width !== n * K * 2) Object.assign(cv, { width: n * K * 2, height: n * K });
  const g = cv.getContext('2d')!;
  g.clearRect(0, 0, cv.width, cv.height);
  const punkt = (i: number, j: number, farbe: string, r = K) => {
    g.fillStyle = farbe;
    g.fillRect((i - j + n) * K - r / 2, ((i + j) * K) / 2 - r / 4, r, r / 2);
  };
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      if (!s.erkundet[j * n + i]) continue;
      const frei = s.karte.frei(i, j);
      const wasser = boden[j * n + i] === Boden.Wasser;
      punkt(i, j, wasser ? '#4f6b6277' : frei ? '#e3dcc855' : '#e3dcc8cc', K * 1.6);
    }
  if (s.erkundet[Math.floor(ausgang.y) * n + Math.floor(ausgang.x)]) punkt(ausgang.x, ausgang.y, '#f0a531', K * 6);
  punkt(s.held.x, s.held.y, '#d1364a', K * 5);
}
