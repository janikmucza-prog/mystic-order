// Leuchtende Zeichen: die der Fähigkeiten aus ui/zeichen/ und hier die der Klassenwaffen: [Farbe, Linien, Fläche].
import { glockenschmied } from './zeichen/glockenschmied.js';
import { gezeitenruferin } from './zeichen/gezeitenruferin.js';
import { dornenjaeger } from './zeichen/dornenjaeger.js';
import { schwarmhirte } from './zeichen/schwarmhirte.js';
import { spiegeltaenzer } from './zeichen/spiegeltaenzer.js';
import { sternenleser } from './zeichen/sternenleser.js';

const WAFFEN = {
  hammer: ['#a9adb2', 'M20 86L54 40', 'M36 20L52 8L84 34L70 52Z'],
  armbrust: ['#b08a54', 'M18 80L72 26M22 28Q60 14 74 24Q86 40 70 78M22 28L70 78', 'M12 78L22 88L34 72L26 64Z'],
  klingen: ['#cfdbe2', 'M16 84L26 74M80 84L70 74', 'M22 70L80 10L74 30L30 78ZM74 70L16 10L22 30L66 78Z'],
  stab: ['#a5814e', 'M22 88L62 26M62 26Q54 8 72 8Q88 12 80 28', 'M70 14A8 8 0 1 1 69 14Z'],
};
const ZEICHEN = {
  ...WAFFEN,
  ...glockenschmied,
  ...gezeitenruferin,
  ...dornenjaeger,
  ...schwarmhirte,
  ...spiegeltaenzer,
  ...sternenleser,
};

// Malt das Zeichen, falls es eines gibt
export function maleZeichen(x, name) {
  const z = ZEICHEN[name];
  if (!z) return false;
  const [farbe, linien, flaeche] = z;
  x.save();
  x.lineCap = x.lineJoin = 'round';
  x.shadowColor = farbe;
  x.shadowBlur = 12;
  if (flaeche) {
    const v = x.createLinearGradient(20, 10, 76, 90);
    v.addColorStop(0, farbe);
    v.addColorStop(1, '#2a221a');
    x.fillStyle = v;
    x.fill(new Path2D(flaeche));
  }
  x.strokeStyle = farbe;
  x.lineWidth = 5;
  x.stroke(new Path2D(linien));
  x.restore();
  return true;
}
