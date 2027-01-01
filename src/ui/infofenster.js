// Schwebendes Fenster direkt am gewählten Gegenstand: Werte, Vergleich mit dem Angelegten und was man damit tun kann.
import { el, knopf } from './bausteine.js';
import { beschreibung, titel, vergleich } from './stuecke.js';

const ABSTAND = 10; // Bildpunkte zum Gegenstand
const RAND = 8; // und zum Rand der Tafel

const klemme = (wert, von, bis) => Math.max(von, Math.min(bis, wert));

// Rechts daneben, sonst links, sonst darunter oder darüber. Alles in Bildpunkten des Bildschirms
function platz(ziel, b, h, tafel) {
  const oben = klemme(ziel.top, tafel.top + RAND, Math.max(tafel.top + RAND, tafel.bottom - h - RAND));
  if (ziel.right + ABSTAND + b <= tafel.right - RAND) return [ziel.right + ABSTAND, oben];
  if (ziel.left - ABSTAND - b >= tafel.left + RAND) return [ziel.left - ABSTAND - b, oben];
  const links = klemme(ziel.left + ziel.width / 2 - b / 2, tafel.left + RAND, tafel.right - b - RAND);
  const darunter = ziel.bottom + ABSTAND;
  if (darunter + h <= tafel.bottom - RAND) return [links, darunter];
  return [links, Math.max(tafel.top + RAND, ziel.top - ABSTAND - h)];
}

function stelleHin(fenster, zu) {
  const tafel = fenster.offsetParent;
  const ziel = tafel?.querySelector('.slot.on');
  if (!ziel) return fenster.remove();
  const t = tafel.getBoundingClientRect();
  const [x, y] = platz(ziel.getBoundingClientRect(), fenster.offsetWidth, fenster.offsetHeight, t);
  fenster.style.left = `${x - t.left - tafel.clientLeft + tafel.scrollLeft}px`;
  fenster.style.top = `${y - t.top - tafel.clientTop + tafel.scrollTop}px`;
  // Ein Tipp daneben schließt es
  tafel.onclick = (e) => fenster.isConnected && !e.target.onclick && !e.target.closest('button, .infofenster') && zu();
}

// wahl: { it, taten: [Knöpfe], zu (schließt), vergleichen, gold, warnung }
export function infofenster({ it, taten, zu, vergleichen = true, gold, warnung }) {
  const f = el('div', `infofenster rand${it.q}`);
  f.setAttribute('role', 'dialog');
  const kreuz = knopf('✕', 'kreuz', zu);
  kreuz.setAttribute('aria-label', 'Schließen');
  f.append(kreuz, el('h4', null, titel(it)), el('div', 'werte', beschreibung(it)));
  if (gold != null) f.append(el('b', 'gold', `${gold} Gold`));
  if (vergleichen) f.append(el('div', null, vergleich(it)));
  if (warnung) f.append(el('p', 'warnung', warnung));
  const reihe = el('div', 'taten');
  reihe.append(...taten);
  f.append(reihe);
  queueMicrotask(() => stelleHin(f, zu)); // erst wenn es in der Tafel steht, sind die Maße bekannt
  return f;
}
