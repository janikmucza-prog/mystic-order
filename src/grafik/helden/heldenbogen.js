// Hält das Bild des Helden auf dem Stand seiner Ausrüstung: Wechselt er ein Stück, wird sein Bogen neu gemalt.
// Solange das dauert, ist noch der alte zu sehen.
import { zustand } from '../../spiel/zustand.js';
import { gibFrei, reserviere, uebernimm } from '../figuren/bogen.js';
import { figurVon } from '../figuren/verzeichnis.js';
import { aussehen, koerperVon, legeAn } from './anlegen.js';
import { MALFLAECHE, angaben, maleBlatt, plane } from './blatt.js';
import { ladeKoerper } from './koerper.js';
import { malwerk } from './malwerk.js';

let koerper = null;
let geladen = ''; // welcher Körper das ist
let werk = null;
let gemalt = null; // das Aussehen im aktuellen Bogen
let beschaeftigt = false;
let unmoeglich = false;
let ersatz = null; // lädt den fertigen Bogen, wenn das erste Malen zu lange dauert
const GEDULD = 1500; // Millisekunden

const naechstesBild = () => new Promise((fertig) => requestAnimationFrame(fertig));

async function male(name, wie) {
  const gesucht = koerperVon(name, zustand.angelegt);
  if (gesucht !== geladen) koerper = await ladeKoerper(gesucht);
  geladen = gesucht;
  if (!werk || werk.verloren()) werk = malwerk(...MALFLAECHE);
  if (!werk) throw new Error('Dieses Gerät kann den Helden nicht selbst malen');
  const { haltung, teile } = await legeAn(koerper, zustand.angelegt);
  const plan = plane(koerper, haltung, teile);
  const nochGueltig = async () => (await naechstesBild(), aussehen(zustand.angelegt) === wie);
  const blatt = await maleBlatt(werk, koerper, plan, teile, nochGueltig);
  if (!blatt) return;
  await ersatz;
  uebernimm(name, blatt, angaben(koerper, plan));
  gemalt = wie;
}

// Einmal je Bild aufgerufen, tut fast immer nichts
export function kleideHeld() {
  if (unmoeglich || beschaeftigt || !zustand.klasse) return;
  const wie = aussehen(zustand.angelegt);
  if (wie === gemalt) return;
  const name = figurVon('held').bild;
  beschaeftigt = true;
  if (gemalt === null && !ersatz) {
    reserviere(name);
    setTimeout(() => gemalt === null && (ersatz ||= gibFrei(name)), GEDULD);
  }
  male(name, wie)
    .catch((e) => {
      console.warn(e.message);
      unmoeglich = true;
      if (gemalt === null) ersatz ||= gibFrei(name);
    })
    .finally(() => (beschaeftigt = false));
}
