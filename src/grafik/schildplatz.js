// Sucht für ein Namensschild einen freien Platz rund um das, was es benennt. Kästen: [x, y, Breite, Höhe].
const HOEHE = 23; // Zeilenabstand gestapelter Schilder

const ueberlappt = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];

// Bevorzugt darüber, dann darunter, daneben, zuletzt immer weiter oben oder unten, bis nichts mehr im Weg ist
export function schildplatz(x, y, breite, hindernisse) {
  const kasten = (links, oben) => [links, oben, breite, 21];
  const frei = (k) => !hindernisse.some((h) => ueberlappt(k, h));
  const mitte = x - breite / 2;
  const nahe = [kasten(mitte, y - 31), kasten(mitte, y + 12), kasten(x + 20, y - 12), kasten(x - 20 - breite, y - 12)];
  const erster = nahe.find(frei);
  if (erster) return erster;
  for (let k = 1; ; k++) {
    const weiter = [nahe[0][1] - k * HOEHE, nahe[1][1] + k * HOEHE].map((oben) => kasten(mitte, oben)).find(frei);
    if (weiter) return weiter;
  }
}
