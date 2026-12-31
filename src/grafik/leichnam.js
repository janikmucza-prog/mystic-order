// Der gefallene Held: seine Figur liegt flach am Boden, darunter eine dunkle Lache, darüber ein schwaches Glimmen.
import { oval } from '../kern/leinwand.js';
import { bild } from './bilder.js';
import { glanz } from './effekte.js';
import { figurVon } from './figuren/verzeichnis.js';

export function zeichneLeichnam(g, x, y, t) {
  const figur = figurVon('held');
  const b = bild(`figuren/${figur.bild}-vorn`);
  if (!b) return;
  const k = (figur.hoehe / b.height) * 0.92;
  oval(g, x, y, 46, 21, 'rgba(34,4,3,.75)');
  g.save();
  g.translate(x, y);
  // Bildachsen auf den Boden gelegt: der Kopf zeigt nach rechts hinten
  g.transform(0.66 * k, 0.4 * k, -0.86 * k, 0.4 * k, 0, 0);
  g.drawImage(b, -b.width / 2, -b.height / 2);
  g.restore();
  g.globalCompositeOperation = 'lighter';
  g.globalAlpha = 0.26 + Math.sin(t * 2) * 0.1;
  g.drawImage(glanz('255,165,60'), x - 40, y - 42, 80, 60);
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
}
