// Finger auf der Spielfläche: antippen zum Laufen, Angreifen, Aufheben. Halten führt den Helden.
import { iso } from '../core/iso';
import type { Beute, Monster, Spielstand } from '../entities/typen';
import { schilder } from '../grafik/beschriftung';
import { flaeche, sicht } from '../grafik/sicht';
import type { Anzeige } from '../grafik/szene';
import { greifeAn, hole, laufe, naechsterGegner } from '../spiel/befehle';

const HALTEN_AB = 200; // Millisekunden
let finger: { id: number; x: number; y: number; seit: number; kampf: boolean } | null = null;
let zuletzt = 0;

function trifftBeute(s: Spielstand, px: number, py: number): Beute | undefined {
  return s.beute.find((b) => {
    const k = schilder.get(b);
    return b.item && k && px > k[0] - 6 && px < k[0] + k[2] + 6 && py > k[1] - 6 && py < k[1] + k[3] + 8;
  });
}

// Großzügig für Daumen: der Gegner, dessen Körper dem Finger am nächsten ist.
function trifftGegner(s: Spielstand, px: number, py: number): Monster | null {
  let bester: Monster | null = null;
  let naehe = 52;
  for (const m of s.monster) {
    const [x, y] = iso(m.x, m.y);
    const d = Math.hypot(px - x, (py - (y - 40)) * 0.65);
    if (d < naehe) [bester, naehe] = [m, d];
  }
  return bester;
}

function tippe(s: Spielstand, ui: Anzeige, sx: number, sy: number): boolean {
  const [px, py] = sicht.zurWelt(sx, sy);
  const beute = trifftBeute(s, px, py);
  if (beute) {
    hole(s, beute);
    return false;
  }
  const gegner = trifftGegner(s, px, py);
  if (gegner) {
    greifeAn(s, gegner);
    return true;
  }
  const ziel = sicht.zurKachel(sx, sy);
  if (laufe(s, ziel)) ui.marke = { ...ziel, t: 1 };
  return false;
}

// Gehaltener Finger: weiterlaufen oder nach dem Sieg den Gegner neben dem Finger nehmen.
export function eingabeTakt(s: Spielstand, ui: Anzeige, jetzt: number) {
  if (ui.marke) ui.marke.t -= 0.05;
  if (!finger || jetzt - finger.seit < HALTEN_AB || jetzt - zuletzt < 120) return;
  zuletzt = jetzt;
  const ziel = sicht.zurKachel(finger.x, finger.y);
  if (!finger.kampf) laufe(s, ziel);
  else if (s.befehl.art !== 'angriff') {
    const m = naechsterGegner(s, ziel, 3);
    if (m) greifeAn(s, m);
  }
}

export function starteEingabe(holeStand: () => Spielstand, ui: Anzeige) {
  flaeche.addEventListener('pointerdown', (e) => {
    const s = holeStand();
    if (s.pause || finger) return;
    flaeche.setPointerCapture(e.pointerId);
    const kampf = tippe(s, ui, e.clientX, e.clientY);
    finger = { id: e.pointerId, x: e.clientX, y: e.clientY, seit: performance.now(), kampf };
  });
  flaeche.addEventListener('pointermove', (e) => {
    if (finger?.id === e.pointerId) Object.assign(finger, { x: e.clientX, y: e.clientY });
  });
  for (const art of ['pointerup', 'pointercancel'] as const)
    flaeche.addEventListener(art, (e) => {
      if (finger?.id === e.pointerId) finger = null;
    });
  // Kein Zoomen und Scrollen der Seite
  for (const art of ['gesturestart', 'dblclick', 'contextmenu']) addEventListener(art, (e) => e.preventDefault());
}
