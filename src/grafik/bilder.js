// Lädt gemalte Bilder und gibt sie unter ihrem Pfad heraus, zum Beispiel 'figuren/skelett-vorn'.
const geladen = new Map();

export const bild = (pfad) => geladen.get(pfad);

// Über fetch und Blob, damit die Bilder auch in abgeschotteten Rahmen lesbar bleiben
async function lade(pfad) {
  const antwort = await fetch(`bilder/${pfad}.webp`);
  if (!antwort.ok) throw new Error(`Bild fehlt: ${pfad}`);
  const adresse = URL.createObjectURL(await antwort.blob());
  const b = new Image();
  await new Promise((gut, schlecht) => {
    b.onload = gut;
    b.onerror = () => schlecht(new Error(`Bild unlesbar: ${pfad}`));
    b.src = adresse;
  });
  geladen.set(pfad, b);
}

export const ladeBilder = (pfade) =>
  Promise.all([...new Set(pfade)].map((p) => lade(p).catch((e) => console.warn(e.message))));
