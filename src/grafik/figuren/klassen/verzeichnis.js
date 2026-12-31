// Anmeldung der spielbaren Klassen und ihre ruhige Haltung in der Klassenwahl.
import { baue } from '../geruest.js';
import { pose } from '../pose.js';
import { ball } from '../werkzeug.js';
import { glockenschmied } from './glockenschmied.js';
import { gezeitenruferin } from './gezeitenruferin.js';
import { dornenjaeger } from './dornenjaeger.js';
import { schwarmhirte } from './schwarmhirte.js';
import { spiegeltaenzer } from './spiegeltaenzer.js';
import { sternenleser } from './sternenleser.js';

export const klassenplaene = {
  glockenschmied,
  gezeitenruferin,
  dornenjaeger,
  schwarmhirte,
  spiegeltaenzer,
  sternenleser,
};

export function baueKlasse(id) {
  const plan = klassenplaene[id],
    m = baue(plan);
  m.userData.plan = plan;
  schultern(m, plan);
  dunkleNach(m);
  stelle(m, 0);
  return m;
}

// Nackenmuskel und Schulterrundung, damit Arme nicht wie angesteckt wirken
function schultern(m, plan) {
  const { chest, arms } = m.userData,
    { schulter: b, armDicke } = plan.masse,
    stoff = arms[0][0].children[0].material;
  [-1, 1].forEach((s, n) => {
    ball(armDicke[0] * 1.28, stoff, 0, -0.02, 0, arms[n][0], 1, 1.25, 1.05);
    ball(0.09, stoff, s * b * 0.45, 0.655, -0.02, chest, 1.25, 0.5, 0.8).rotation.z = -s * 0.5;
  });
}

// Farbwerte einmalig in lineares Licht umrechnen, sonst wirken sie ausgeblichen
const erledigt = new WeakSet();
function dunkleNach(m) {
  m.traverse((o) => {
    if (!o.material || erledigt.has(o.material)) return;
    erledigt.add(o.material);
    o.material.color.convertSRGBToLinear();
  });
}

export function faerbeKlasse(m, haut, tuch) {
  const { farben } = m.userData.plan;
  farben.haut.forEach((s) => s.color.set(haut).convertSRGBToLinear());
  farben.tuch.forEach((s) => s.color.set(tuch).convertSRGBToLinear());
}

// Atmende Grundhaltung zum Zeitpunkt t (Sekunden)
export function stelle(m, t) {
  const { plan, arms, legs, body, chest, base } = m.userData,
    h = plan.haltung,
    atem = Math.sin(t * 1.5);
  pose(m, -1, 0);
  h.arme.forEach(([vor, beuge, seit], n) => {
    arms[n][0].rotation.set(vor + atem * 0.012, 0, seit);
    arms[n][1].rotation.x = beuge - atem * 0.014;
  });
  legs.forEach((l, n) => {
    const s = n ? -1 : 1;
    l[0].rotation.x = -h.beine * s;
    l[0].rotation.z = -s * (0.03 + h.beine * 0.35);
    l[1].rotation.x = h.beine * (n ? 1.1 : 0.7);
    l[2].rotation.x = -(l[0].rotation.x + l[1].rotation.x);
  });
  body.position.y = base - (h.senken || 0) - h.beine * 0.06;
  body.rotation.y = h.drehung || 0;
  // Gewicht auf einem Bein: Hüfte kippt, Schultern gleichen aus
  body.rotation.z = 0.045;
  body.position.x = 0.03;
  chest.rotation.set(plan.masse.neigung + atem * 0.008, 0.1, -0.075);
  legs[0][0].rotation.z += -0.045;
  legs[1][0].rotation.z += -0.045;
  legs[1][0].rotation.x -= 0.1;
  legs[1][1].rotation.x += 0.17;
  legs[1][2].rotation.x -= 0.07;
  legs[1][0].rotation.y = 0.32;
  legs[0][0].rotation.y = -0.16;
  const kopf = m.userData.kopf;
  if (kopf)
    kopf.rotation.set(h.kopf[0] - plan.masse.neigung * 0.8, h.kopf[1] + Math.sin(t * 0.5) * 0.05 - (h.drehung || 0), 0);
}
