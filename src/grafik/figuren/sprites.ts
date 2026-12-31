// Fertige Figurenbilder, beim ersten Bedarf erzeugt. Alte fallen aus dem Speicher.
import { baue, type Modell } from './geruest';
import { glockenschmied } from './glockenschmied';
import { krustentraeger, solekriecher } from './verformte';
import { waagenschuetze } from './waagenschuetze';
import { SZ, fotografiere } from './buehne';
import { pose } from './pose';
import { backe } from '../leinwand';

// Neue Figur: Bauplan schreiben und hier eintragen.
const PLAENE = { glockenschmied, solekriecher, krustentraeger, waagenschuetze };
export type FigurArt = keyof typeof PLAENE;

const modelle: Partial<Record<FigurArt, Modell>> = {};
const bilder = new Map<string, HTMLCanvasElement>();
const HOECHSTENS = 480;

// Dünne helle Kante, damit sich Gegner vom Boden abheben.
function mitKante(bild: HTMLCanvasElement): HTMLCanvasElement {
  const hell = backe(
    SZ,
    SZ,
    (g) => {
      g.drawImage(bild, 0, 0);
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = 'rgba(227,220,200,.6)';
      g.fillRect(0, 0, SZ, SZ);
    },
    1,
  );
  return backe(
    SZ,
    SZ,
    (g) => {
      for (const [x, y] of [
        [1.4, 0],
        [-1.4, 0],
        [0, 1.4],
        [0, -1.4],
      ])
        g.drawImage(hell, x, y);
      g.drawImage(bild, 0, 0);
    },
    1,
  );
}

export function sprite(art: FigurArt, richtung: number, schritt: number, schlag: number): HTMLCanvasElement {
  const schluessel = `${art},${richtung},${schritt},${schlag}`;
  let bild = bilder.get(schluessel);
  if (bild) bilder.delete(schluessel);
  else {
    const m = (modelle[art] ??= baue(PLAENE[art]));
    pose(m, schritt, schlag);
    m.wurzel.rotation.y = (richtung / 8) * 6.283;
    bild = fotografiere(m.wurzel);
    if (art !== 'glockenschmied') bild = mitKante(bild);
    if (bilder.size >= HOECHSTENS) bilder.delete(bilder.keys().next().value!);
  }
  bilder.set(schluessel, bild);
  return bild;
}
