// Anmeldung der spielbaren Klassen und Bau ihrer 3D-Figur.
import { baue } from '../geruest.js';
import { ball } from '../werkzeug.js';
import { verschmelze } from '../verschmelzen.js';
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
  return verschmelze(m);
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

// Farbwerte einmalig in lineares Licht umrechnen, dann aufhellen, damit die kleinen Figuren im Dunkeln lesbar bleiben
const HELL = 1.9;
const erledigt = new WeakSet();
function dunkleNach(m) {
  m.traverse((o) => {
    if (!o.material || erledigt.has(o.material)) return;
    erledigt.add(o.material);
    o.material.color.convertSRGBToLinear().multiplyScalar(HELL);
  });
}
