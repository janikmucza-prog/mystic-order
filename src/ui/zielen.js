// Fähigkeitsknöpfe: antippen wirkt auf den nächsten Gegner, ziehen zielt. Beim Loslassen geht es los, zurück auf den Knopf bricht ab.
// Der erste Knopf schlägt weiter zu, solange der Finger liegt.
import { zustand } from '../spiel/zustand.js';
import { zielBei, naechsterGegner } from '../spiel/ziele.js';
import { FAEHIGKEITEN } from '../daten/faehigkeiten.js';
import { ISO_B, ISO_H } from '../kern/leinwand.js';
import { setzeVisier } from '../grafik/visier.js';
import { grundangriff } from '../spiel/leiste.js';
import { benutzeFaehigkeit } from './leiste.js';

const ZIEHT = 20; // Bildpunkte, ab denen aus dem Antippen ein Zielen wird
const WEG = 130; // so weit muss der Finger für die volle Reichweite
const NACHSCHLAG = 260; // Millisekunden, ab denen ein liegender Finger weiterschlägt
const AB = 3; // Felder: Nahkampf braucht kein Zielen
const ARM = 1.6; // Felder, in denen ein Nahkämpfer weiterschlägt
let griff = null; // { nr, id, x, y, dx, dy, seit, gezielt, dauernd }

const zielbar = (id) => FAEHIGKEITEN[id].reichweite > AB;
const bereit = () => !zustand.pause && !zustand.tot && !zustand.uebergang;

function loese(id) {
  if (zustand.held.schlaegt) zustand.vorgemerkt = id;
  else benutzeFaehigkeit(id);
}

// Wohin der gezogene Finger auf der Karte zeigt
function zielpunkt({ id, dx, dy }) {
  const [x, y] = [dx / ISO_B + dy / ISO_H, dy / ISO_H - dx / ISO_B];
  const l = Math.hypot(x, y) || 1;
  const weit = FAEHIGKEITEN[id].reichweite * Math.min(1, Math.hypot(dx, dy) / WEG);
  return { x: zustand.held.x + (x / l) * weit, y: zustand.held.y + (y / l) * weit };
}

function fasse(b, nr, e) {
  e.preventDefault();
  const { s: id } = b.dataset;
  if (!id || griff || !bereit()) return;
  griff = { nr: e.pointerId, id, x: e.clientX, y: e.clientY, dx: 0, dy: 0, seit: performance.now(), dauernd: !nr };
  if (!zielbar(id)) loese(id);
}

function ziehe(e) {
  if (griff?.nr !== e.pointerId || !zielbar(griff.id)) return;
  Object.assign(griff, { dx: e.clientX - griff.x, dy: e.clientY - griff.y });
  if (Math.hypot(griff.dx, griff.dy) > ZIEHT) griff.gezielt = griff.draussen = true;
  else griff.draussen = false;
}

function lasseLos(e) {
  if (griff?.nr !== e.pointerId) return;
  const g = griff;
  griff = null;
  setzeVisier(null);
  if (e.type === 'pointercancel' || !zielbar(g.id) || !bereit() || g.schlug) return;
  if (g.gezielt && !g.draussen) return;
  if (g.gezielt) zustand.visier = zielBei(zielpunkt(g), FAEHIGKEITEN[g.id].reichweite);
  loese(g.id);
}

// Je Bild: Visier nachführen und mit liegendem Finger weiterschlagen
export function folgeZiel(jetzt) {
  if (!griff) return;
  if (!bereit()) return setzeVisier(null);
  if (griff.draussen) {
    const ort = zielpunkt(griff);
    return setzeVisier({ ort, ziel: zielBei(ort, FAEHIGKEITEN[griff.id].reichweite) });
  }
  setzeVisier(null);
  if (griff.gezielt || !griff.dauernd || jetzt - griff.seit < NACHSCHLAG || zustand.held.schlaegt) return;
  const angriff = grundangriff(); // ohne Mana der kostenlose
  if (!naechsterGegner(Math.max(ARM, angriff.reichweite || 0))) return;
  griff.schlug = true;
  benutzeFaehigkeit(angriff.id);
}

export function starteZielen() {
  document.querySelectorAll('.sk').forEach((b, nr) => b.addEventListener('pointerdown', (e) => fasse(b, nr, e)));
  addEventListener('pointermove', ziehe);
  addEventListener('pointerup', lasseLos);
  addEventListener('pointercancel', lasseLos);
}
