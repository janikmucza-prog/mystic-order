// Was einen Elite-Gegner von seiner Art unterscheidet. Einzige Stelle, die beide zusammenrechnet.
import { ELITE } from '../daten/elite.js';
import { GEGNER } from '../daten/gegner/verzeichnis.js';

const LEBEN = 160; // kommt zum Leben der Art dazu, damit der Kampf auch bei kleinen Wesen etwa 10 Sekunden dauert
const SCHADEN = 1.35;
export const ERFAHRUNG = 5; // so viel mal mehr als ein gewöhnlicher Gegner seiner Art
export const GROESSE = 1.28;

const grundleben = (art, elite) => GEGNER[art].leben + (elite ? LEBEN : 0);
const ZAEH = 0.65; // Leben wächst mit der Kraft schneller als Schaden und Erfahrung, denn die Fähigkeitenbäume machen den Helden stark
export const volleLeben = (art, elite, kraft) => Math.round(grundleben(art, elite) * kraft * (1 + (kraft - 1) * ZAEH));

export const zugVon = (m) => ELITE[m.elite?.zug];

// Die Werte seiner Art, wie sie für genau diesen Gegner gerade gelten
export function artVon(m) {
  const art = GEGNER[m.art];
  const zug = zugVon(m);
  if (!zug) return { ...art, tempo: art.tempo * m.eile, schaden: art.schaden * m.kraft };
  const rast = zug.rast && m.hp < m.max / 2 ? zug.rast : 1;
  return {
    ...art,
    name: m.elite.name,
    tempo: art.tempo * (zug.tempo || 1) * rast,
    schaden: art.schaden * m.kraft * SCHADEN * (zug.schaden || 1) * rast,
    bonusBeute: true,
  };
}

// Was nach einem gelungenen Treffer eines Elite-Gegners am Helden oder an ihm selbst geschieht
export function nachTreffer(m, held, anteil) {
  const zug = zugVon(m);
  if (zug?.bremst) held.langsam = Math.max(held.langsam, zug.bremst);
  if (zug?.saugt) m.hp = Math.min(m.max, Math.round(m.hp + m.max * anteil * zug.saugt));
}
