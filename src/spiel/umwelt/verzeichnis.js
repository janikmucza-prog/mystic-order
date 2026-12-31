// Anmeldung der Gefahren eines Ortes. Neue: Datei mit { beginne(karte), rechne(stand, k) } schreiben, hier eintragen,
// im Level unter umwelt nennen und in grafik/umwelt/ sichtbar machen. Anschluss k siehe spiel/umwelt.js.
import { gezeiten } from './gezeiten.js';
import { bruch } from './bruch.js';
import { gewitter } from './gewitter.js';
import { fallen } from './fallen.js';
import { leuchtfeuer } from './leuchtfeuer.js';
import { herzschlag } from './herzschlag.js';

export const UMWELT = { gezeiten, bruch, gewitter, fallen, leuchtfeuer, herzschlag };
