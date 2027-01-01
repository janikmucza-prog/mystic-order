// Liest das gemalte Bild eines Gegenstands aus: Farben ohne das gemalte Seitenlicht und der Kasten um das Gemalte.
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
