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

export const texturnamen = (thema) =>
  [thema.boden, ...(thema.dazu || []).map((d) => d.textur), thema.mauer, thema.fels, thema.tiefe?.textur].filter(
    Boolean,
  );

// Die Fläche unter den Inseln, in der Farbe des Themas
function gefaerbt({ textur, ton, rot }) {
  const cv = kachel(textur, 1024);
  const g = cv.getContext('2d');
  // Blut statt Lauge: erst entfärben, sonst bliebe vom grünen Bild nichts übrig
  if (rot) {
    g.globalCompositeOperation = 'saturation';
    g.fillStyle = '#808080';
    g.fillRect(0, 0, 1024, 1024);
    g.globalCompositeOperation = 'color-dodge';
    g.fillStyle = '#707070';
    g.fillRect(0, 0, 1024, 1024);
  }
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = ton;
  g.fillRect(0, 0, 1024, 1024);
  return cv;
}

export const texturenVon = (thema) => ({
  boden: kachel(thema.boden, 1024),
  dazu: (thema.dazu || []).map((d) => kachel(d.textur, 1024)),
  mauer: thema.mauer && kachel(thema.mauer, 512),
  fels: thema.fels && kachel(thema.fels, 512),
  tiefe: thema.tiefe && gefaerbt(thema.tiefe),
});
