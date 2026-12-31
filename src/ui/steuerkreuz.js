// Steuerkreuz für den linken Daumen, für alle, die nicht tippen wollen. An- und ausschalten in der Pause.
import { zustand } from '../spiel/zustand.js';
import { schrittIn } from '../spiel/ziele.js';
import { ISO_B, ISO_H } from '../kern/leinwand.js';
import { melde } from './einstellungen.js';

const RADIUS = 58; // Bildpunkte vom Mittelpunkt bis zum Rand
const TOT = 0.18; // so wenig Ausschlag zählt noch als Ruhe
const kreuz = document.getElementById('steuerkreuz');
const knauf = kreuz.firstElementChild;
let daumen = null; // { nr, dx, dy }, beide von -1 bis 1

function lenke(e) {
  const r = kreuz.getBoundingClientRect();
  const [x, y] = [(e.clientX - r.left - r.width / 2) / RADIUS, (e.clientY - r.top - r.height / 2) / RADIUS];
  const l = Math.max(1, Math.hypot(x, y));
  Object.assign(daumen, { dx: x / l, dy: y / l });
  knauf.style.transform = `translate(${daumen.dx * RADIUS * 0.6}px,${daumen.dy * RADIUS * 0.6}px)`;
}

function lasseLos(e) {
  if (daumen?.nr !== e.pointerId) return;
  daumen = null;
  knauf.style.transform = '';
  zustand.pfad = [];
}

// Je Bild: Solange der Daumen drückt, läuft der Held in diese Richtung
export function folgeDaumen() {
  if (!daumen || zustand.pause || zustand.tot || Math.hypot(daumen.dx, daumen.dy) < TOT) return;
  const { dx, dy } = daumen;
  const ort = schrittIn(dx / ISO_B + dy / ISO_H, dy / ISO_H - dx / ISO_B);
  Object.assign(zustand, { ziel: null, wunsch: null, besuch: null, pfad: ort ? [[ort.x, ort.y]] : [] });
}

export function starteSteuerkreuz() {
  melde('steuerkreuz', false, (an) => {
    kreuz.hidden = !an;
    document.body.classList.toggle('mitkreuz', an);
  });
  kreuz.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    daumen = { nr: e.pointerId, dx: 0, dy: 0 };
    lenke(e);
  });
  addEventListener('pointermove', (e) => daumen?.nr === e.pointerId && lenke(e));
  addEventListener('pointerup', lasseLos);
  addEventListener('pointercancel', lasseLos);
}
