// Lädt gemalte Bilder und gibt sie unter ihrem Pfad heraus, zum Beispiel 'figuren/skelett'.
const geladen = new Map();

export const bild = (pfad) => geladen.get(pfad);

// Über fetch und Blob, damit die Bilder auch in abgeschotteten Rahmen lesbar bleiben
async function lade(pfad) {
  const antwort = await fetch(`bilder/${pfad}.webp`);
  if (!antwort.ok) throw new Error(`Bild fehlt: ${pfad}`);
  const blob = await antwort.blob();
  // Fertig entpackt, damit das erste Zeichnen nicht stockt
  if (globalThis.createImageBitmap) return geladen.set(pfad, await createImageBitmap(blob));
  const adresse = URL.createObjectURL(blob);
  const b = new Image();
  await new Promise((gut, schlecht) => {
    b.onload = gut;
    b.onerror = () => schlecht(new Error(`Bild unlesbar: ${pfad}`));
    b.src = adresse;
  });
  geladen.set(pfad, b);
}

// Legt ein selbst gemaltes Bild unter seinem Pfad ab
export function setzeBild(pfad, b) {
  vergiss(pfad);
  geladen.set(pfad, b);
}

// Gibt ein Bild wieder frei, zum Beispiel wenn seine Figur im Level nicht vorkommt
export function vergiss(pfad) {
  const b = geladen.get(pfad);
  b?.close?.();
  if (b?.getContext) b.width = 0; // sonst behält Safari den Speicher
  geladen.delete(pfad);
}

export const ladeBilder = (pfade) =>
  Promise.all([...new Set(pfade)].map((p) => lade(p).catch((e) => console.warn(e.message))));
