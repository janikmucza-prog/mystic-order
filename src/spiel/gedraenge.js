// Gegner weichen einander aus, damit ein Rudel den Helden umringt und nicht an einer Stelle steht.
import { istBoden } from './karte.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';

const KOERPER = 0.0039; // Felder Halbmesser je Bildpunkt Größe
const EILE = 7; // so schnell löst sich eine Überlappung auf, je Sekunde
const NAEHE = 12; // weiter weg vom Helden drängt niemand

const halbmesser = (m) => GEGNER[m.art].hoehe * KOERPER * (m.elite ? 1.2 : 1);

function schiebe(m, dx, dy) {
  if (!GEGNER[m.art].tempo || m.sprung || m.fest > 0) return;
  if (istBoden(m.x + dx, m.y)) m.x += dx;
  if (istBoden(m.x, m.y + dy)) m.y += dy;
}

export function draenge(gegner, held, dt) {
  const nah = gegner.filter((m) => m.wach && Math.abs(m.x - held.x) < NAEHE && Math.abs(m.y - held.y) < NAEHE);
  for (let i = 0; i < nah.length; i++)
    for (let j = i + 1; j < nah.length; j++) {
      const [a, b] = [nah[i], nah[j]];
      const soll = halbmesser(a) + halbmesser(b);
      let [dx, dy] = [b.x - a.x, b.y - a.y];
      if (Math.abs(dx) > soll || Math.abs(dy) > soll) continue;
      if (!dx && !dy) dx = 0.01;
      const l = Math.hypot(dx, dy);
      if (l >= soll) continue;
      const s = (((soll - l) / l) * Math.min(1, EILE * dt)) / 2;
      schiebe(a, -dx * s, -dy * s);
      schiebe(b, dx * s, dy * s);
    }
}
