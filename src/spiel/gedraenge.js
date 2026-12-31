// Gegner weichen einander aus, damit ein Rudel den Helden umringt und nicht an einer Stelle steht.
import { istBoden } from './karte.js';
import { abstand } from '../kern/mathe.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';

const KOERPER = 0.0052; // Felder Halbmesser je Bildpunkt Größe
const EILE = 14; // so schnell löst sich eine Überlappung auf, je Sekunde
const HELD = 0.42; // Halbmesser des Helden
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
      // Wer näher am Helden steht, behält seinen Platz, der andere weicht. So bildet sich ein Ring statt eines Knäuels
      const s = ((soll - l) / l) * Math.min(1, EILE * dt);
      const vorn = abstand(a, held) < abstand(b, held) ? 0.15 : 0.85;
      schiebe(a, -dx * s * vorn, -dy * s * vorn);
      schiebe(b, dx * s * (1 - vorn), dy * s * (1 - vorn));
    }
  for (const m of nah) {
    const l = abstand(m, held) || 0.01;
    const soll = Math.min(halbmesser(m) + HELD, (GEGNER[m.art].nah || 1) - 0.05);
    if (l < soll) schiebe(m, ((m.x - held.x) / l) * (soll - l), ((m.y - held.y) / l) * (soll - l));
  }
}
