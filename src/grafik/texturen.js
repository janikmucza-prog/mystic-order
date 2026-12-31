// Boden- und Mauertexturen eines Themas in der Größe, die Boden und Mauer erwarten.
import { backe } from '../kern/leinwand.js';
import { bild } from './bilder.js';

// Das gemalte Bild zweimal zwei in eine Fläche dieser Größe. Fehlt es, bleibt schlichtes Grau.
const kachel = (name, groesse) =>
  backe(
    groesse,
    groesse,
    (g) => {
      const b = bild(`texturen/${name}`);
      const s = groesse / 2;
      g.fillStyle = '#3a3733';
      g.fillRect(0, 0, groesse, groesse);
      if (b) for (let k = 0; k < 4; k++) g.drawImage(b, (k % 2) * s, Math.floor(k / 2) * s, s, s);
    },
    1,
  );

export const texturenVon = (thema) => ({ boden: kachel(thema.boden, 1024), mauer: kachel(thema.mauer, 512) });
