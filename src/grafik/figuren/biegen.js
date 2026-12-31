// Biegt ein Figurenbild am Körper: Die Füße bleiben stehen, Hüfte, Oberkörper und Kopf gehen mit. Dazu wird es in waagerechte
// Streifen geschnitten, die sich an ihren Kanten treffen. So bekommt jede gemalte Figur Schwung, ohne eigene Bilder dafür.
const STREIFEN = 8;
const LEHNT = 0.17; // Körperhöhen, um die der Kopf bei voller Neigung zur Seite kommt
const SENKT = 0.09; // und um die er dabei sinkt oder steigt, wenn es zum Betrachter hin oder von ihm weg geht
const HUEFTE = 0.5; // Höhe der Hüfte in Körperhöhen

const begrenzt = (v) => Math.max(0, Math.min(1, v));
const weich = (v) => begrenzt(v) ** 2 * (3 - 2 * begrenzt(v));

// Neigung in einer Höhe v (0 Fuß, 1 Scheitel): unten kaum, oben voll. Was darüber ragt, geht mit
const neigung = (v) => (v < 0.1 ? 0 : v < 1 ? ((v - 0.1) / 0.9) ** 1.3 : 1 + (v - 1) * 1.44);
const becken = (v) => Math.sin(Math.PI * begrenzt(v / (HUEFTE * 2))); // am stärksten an der Hüfte

// Wo eine Höhe v des Bildes nach dem Biegen liegt, in Körperhöhen: [zur Seite, hoch]
function lage(v, { lehnen = [0, 0], hocke = 0, huefte = 0, schultern = 0, drehen = 0 }) {
  const n = neigung(v);
  const beine = Math.min(v, HUEFTE) / HUEFTE;
  return [
    lehnen[0] * LEHNT * n + huefte * becken(v) + drehen * 0.03 * weich((v - 0.45) / 0.3),
    v - hocke * beine - lehnen[1] * SENKT * n + schultern * weich((v - 0.5) / 0.3),
  ];
}

// a: Ausschnitt { b, sx, sy, sw, sh }, m: { breite, hoch, fuss, hoehe } in Bildpunkten, spiegel: -1, wenn die Fläche gespiegelt ist
// bieg: lehnen [seitlich, in die Tiefe] von -1 bis 1 in Bildrichtung, hocke, huefte und schultern in Körperhöhen,
//   drehen: Oberkörper von -1 bis 1 zur Seite gedreht
export function biege(g, a, { breite, hoch, fuss, hoehe }, bieg, spiegel) {
  if (!bieg) return g.drawImage(a.b, a.sx, a.sy, a.sw, a.sh, -fuss, -hoch, breite, hoch);
  const d = hoch / STREIFEN;
  const q = a.sh / STREIFEN;
  const dreht = Math.abs(bieg.drehen || 0);
  let unten = lage(0, bieg);
  for (let k = 0; k < STREIFEN; k++) {
    const oben = lage(((k + 1) * d) / hoehe, bieg);
    const mitte = ((k + 0.5) * d) / hoehe;
    const schmal = 1 - 0.1 * dreht * weich((mitte - 0.4) / 0.3);
    const [x0, y0, x1, y1] = [unten[0], unten[1], oben[0], oben[1]].map((v) => v * hoehe);
    g.save();
    g.transform(schmal, 0, (-(x1 - x0) * spiegel) / d, (y1 - y0) / d, x0 * spiegel, -y0);
    // Ein Punkt Überstand nach unten verdeckt die Naht zum Streifen darunter
    const naht = k ? 1 : 0;
    g.drawImage(a.b, a.sx, a.sy + a.sh - (k + 1) * q, a.sw, q + (naht * q) / d, -fuss, -d, breite, d + naht);
    g.restore();
    unten = oben;
  }
}
