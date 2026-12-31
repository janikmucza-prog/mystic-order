// Angriff, Fertigkeiten und Tränke. Tippen zielt selbst, Ziehen zielt von Hand, Loslassen löst aus.
import daten from '../../data/fertigkeiten.json';
import { unIso } from '../core/iso';
import type { Spielstand } from '../entities/typen';
import type { Anzeige } from '../grafik/szene';
import { trinke } from '../items/inventar';
import type { FertigkeitId } from '../skills/fertigkeiten';
import { angriffNaechster, benutze } from '../spiel/befehle';

const ZIEHEN_AB = 30; // Bildpunkte
const ZIEHEN_VOLL = 110;
let angriffGehalten = false;

// Solange der Angriffsknopf gehalten wird, folgt nach jedem Sieg das nächste Ziel.
export function knopfTakt(s: Spielstand) {
  if (angriffGehalten && s.befehl.art !== 'angriff') angriffNaechster(s);
}

function zielPunkt(s: Spielstand, dx: number, dy: number) {
  const [tx, ty] = unIso(dx, dy);
  const l = Math.hypot(tx, ty) || 1;
  const weit = Math.min(1, Math.hypot(dx, dy) / ZIEHEN_VOLL) * daten.liste.droehnhieb.reichweite;
  return { x: s.held.x + (tx / l) * weit, y: s.held.y + (ty / l) * weit };
}

function fertigkeit(b: HTMLElement, s: Spielstand, ui: Anzeige) {
  const id = b.dataset.fertigkeit as FertigkeitId;
  const zielbar = daten.liste[id].ziel === 'flaeche';
  let start: { x: number; y: number } | null = null;
  let gezogen = false;
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    start = { x: e.clientX, y: e.clientY };
    gezogen = false;
  });
  b.addEventListener('pointermove', (e) => {
    if (!start || !zielbar) return;
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y;
    const weit = Math.hypot(dx, dy) > ZIEHEN_AB;
    gezogen ||= weit;
    ui.zielen = weit ? { punkt: zielPunkt(s, dx, dy), radius: daten.liste.droehnhieb.radius } : null;
  });
  b.addEventListener('pointerup', () => {
    if (!start || s.pause) return;
    // Zurück auf den Knopf ziehen bricht ab
    if (ui.zielen) benutze(s, id, ui.zielen.punkt);
    else if (!gezogen) benutze(s, id);
    start = null;
    ui.zielen = null;
  });
  b.addEventListener('pointercancel', () => {
    start = null;
    ui.zielen = null;
  });
}

export function starteKnoepfe(holeStand: () => Spielstand, ui: Anzeige) {
  const angriff = document.querySelector<HTMLElement>('[data-angriff]')!;
  angriff.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    angriff.setPointerCapture(e.pointerId);
    angriffGehalten = true;
    angriffNaechster(holeStand());
  });
  for (const art of ['pointerup', 'pointercancel']) angriff.addEventListener(art, () => (angriffGehalten = false));
  document.querySelectorAll<HTMLElement>('[data-fertigkeit]').forEach((b) => fertigkeit(b, holeStand(), ui));
  document.querySelectorAll<HTMLElement>('[data-trank]').forEach((b) =>
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      trinke(holeStand(), b.dataset.trank as 'leben' | 'mana');
    }),
  );
}
