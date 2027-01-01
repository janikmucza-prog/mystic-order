// Liest das gemalte Bild eines Gegenstands aus: Farben, Deckung und wie weit jeder Punkt vom Rand entfernt ist.
export async function ladeBildpunkte(name) {
  const antwort = await fetch(`bilder/gegenstaende/${name}.webp`);
  if (!antwort.ok) throw new Error(`Bild fehlt: ${name}`);
  const b = await createImageBitmap(await antwort.blob());
  const [breit, hoch] = [b.width, b.height];
  const flaeche = Object.assign(document.createElement('canvas'), { width: breit, height: hoch });
  const g = flaeche.getContext('2d', { willReadFrequently: true });
  g.drawImage(b, 0, 0);
  b.close?.();
  const punkte = g.getImageData(0, 0, breit, hoch);
  ohneSeitenlicht(punkte);
  fuelleRand(punkte);
  return { punkte, ...umriss(punkte) };
}

// Nimmt das gemalte Licht heraus: kaltes Randlicht und warmer Schein nähern sich dem mittleren Farbton. Das Licht kommt
// beim Malen des Helden für jede Richtung neu dazu. Glühendes bleibt, wie es ist
function ohneSeitenlicht({ data }) {
  const mittel = [0, 0, 0];
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 200) for (let s = 0; s < 3; s++) mittel[s] += data[i + s];
  const hell = (r, g, b) => 0.35 * r + 0.45 * g + 0.2 * b + 1;
  const ton = mittel.map((w) => w / (hell(...mittel) || 1));
  const kalt = ton[2] / ton[0];
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const art = (b + 6) / (r + 6) / kalt;
    const l = hell(r, g, b);
    if (art < 1 && r > 215) continue;
    const k = art > 1 ? Math.min(1, (art - 1.05) / 0.35) : Math.min(0.5, (1 / art - 1.2) / 1.5);
    if (k <= 0) continue;
    const neu = art > 1 ? l * (1 - 0.35 * k) : l;
    for (let s = 0; s < 3; s++) data[i + s] = data[i + s] * (1 - k) + ton[s] * neu * k;
  }
}

// Durchsichtige Punkte bekommen die Farbe ihres Nachbarn in der Zeile, sonst mischt sich am Rand Schwarz hinein
function fuelleRand({ data, width, height }) {
  const nimm = (i, von) => {
    for (let s = 0; s < 3; s++) data[i + s] = data[von + s];
  };
  for (let y = 0; y < height; y++)
    for (const schritt of [1, -1]) {
      let fest = -1;
      for (let k = 0; k < width; k++) {
        const i = (y * width + (schritt > 0 ? k : width - 1 - k)) * 4;
        if (data[i + 3] > 200) fest = i;
        else if (fest >= 0 && data[i + 3] < 60) nimm(i, fest);
      }
    }
}

// Der Kasten um alles Gemalte
export function umriss({ data, width, height }, da = (x, y) => data[(y * width + x) * 4 + 3] > 120) {
  let [l, r, o, u] = [width, 0, height, 0];
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (da(x, y)) [l, r, o, u] = [Math.min(l, x), Math.max(r, x), Math.min(o, y), Math.max(u, y)];
  return { l, r, o, u };
}

// Abstand zum Rand in Rasterschritten, für jedes gesetzte Feld
export function randabstand(voll, breit, hoch) {
  const d = Float32Array.from(voll, (v) => (v ? 1e6 : 0));
  const pruefe = (i, x, y, dx, dy, w) => {
    const [a, b] = [x + dx, y + dy];
    const e = a < 0 || b < 0 || a >= breit || b >= hoch ? 0 : d[b * breit + a];
    d[i] = Math.min(d[i], e + w);
  };
  const lauf = (x, y, s) => {
    const i = y * breit + x;
    if (!d[i]) return;
    pruefe(i, x, y, -s, 0, 1);
    pruefe(i, x, y, 0, -s, 1);
    pruefe(i, x, y, -s, -s, 1.414);
    pruefe(i, x, y, s, -s, 1.414);
  };
  for (let y = 0; y < hoch; y++) for (let x = 0; x < breit; x++) lauf(x, y, 1);
  for (let y = hoch - 1; y >= 0; y--) for (let x = breit - 1; x >= 0; x--) lauf(x, y, -1);
  return d;
}
