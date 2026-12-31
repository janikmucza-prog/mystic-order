// Sterben und Wiederkehren: Die angelegte Ausrüstung bleibt beim Leichnam, der Held erwacht in der Siedlung.
import { zustand, sage } from './zustand.js';
import { karte } from './karte.js';
import { heileGanz } from './werte.js';
import { BEUTEL_GROESSE } from './inventar.js';
import { betrete } from './level.js';
import { LEVEL, SIEDLUNG } from '../daten/level/verzeichnis.js';
import { brichAb } from './schlag.js';
import { melde } from '../kern/ereignisse.js';

const GOLDVERLUST = 0.1;
const NAH = 0.8;

export const istEndgueltig = () => zustand.tot && zustand.hardcore;

export function stirb() {
  if (zustand.tot) return;
  const { held } = zustand;
  const verloren = Math.floor(zustand.gold * GOLDVERLUST);
  // Wer fällt, bevor er seinen Leichnam geborgen hat, findet den alten danach in der Siedlung
  const heim = zustand.leichen.some((l) => l.level !== SIEDLUNG);
  bringeLeichenHeim();
  const angelegt = Object.fromEntries(Object.entries(zustand.angelegt).filter(([, it]) => it));
  if (Object.keys(angelegt).length) zustand.leichen.push({ level: karte.id, x: held.x, y: held.y, angelegt });
  Object.assign(zustand, {
    tot: { ort: karte.name, verloren, heim, t: 0 },
    angelegt: {},
    traenke: {},
    segen: {},
    diener: [],
    zonen: [],
    spaeter: [],
    leben: 0,
    pfad: [],
    ziel: null,
    wunsch: null,
  });
  brichAb(held);
  zustand.gold -= verloren;
  melde('tod');
}

export function erwache() {
  if (!zustand.tot || zustand.hardcore) return;
  zustand.tot = null;
  betrete(SIEDLUNG);
  heileGanz();
  melde('geaendert');
}

// Nach dem Laden und nach einem weiteren Tod liegen die Leichname in der Siedlung, damit nichts verloren geht
export function bringeLeichenHeim() {
  const [x, y] = LEVEL[SIEDLUNG].ruhe;
  zustand.leichen.forEach((l, k) =>
    Object.assign(l, { level: SIEDLUNG, x: x + (k % 4) * 0.9, y: y - Math.floor(k / 4) * 0.9 }),
  );
}

export const leichenHier = () => zustand.leichen.filter((l) => l.level === karte.id);

// Wer bei seinem Leichnam steht, nimmt alles wieder an sich: angelegt, was frei ist, der Rest kommt in den Beutel
export function pruefeLeichen() {
  const l = leichenHier().find((o) => Math.hypot(o.x - zustand.held.x, o.y - zustand.held.y) < NAH);
  if (!l) return;
  let genommen = 0;
  for (const [platz, it] of Object.entries(l.angelegt)) {
    if (!zustand.angelegt[platz]) zustand.angelegt[platz] = it;
    else if (zustand.beutel.length < BEUTEL_GROESSE) zustand.beutel.push(it);
    else continue;
    delete l.angelegt[platz];
    genommen++;
  }
  const leer = !Object.keys(l.angelegt).length;
  if (leer) zustand.leichen.splice(zustand.leichen.indexOf(l), 1);
  if (genommen) {
    sage('Ausrüstung geborgen', 2.5);
    melde('geaendert');
  } else if (!l.voll) {
    l.voll = true;
    sage('Beutel voll');
  }
}
