// Gemalte Texturen laden, bevor Welt und Figuren gebaut werden. Fehlt ein Bild, rechnet texturen.js einen Ersatz.
const NAMEN = ['boden-halle', 'mauer-halle', 'leder', 'tuch', 'rinde', 'bronze', 'eisen'];
const geladen = new Map();

export const bild = (name) => geladen.get(name);

// Über fetch und Blob, damit die Bilder auch in abgeschotteten Rahmen für 3D und toDataURL lesbar bleiben
async function lade(name) {
  const antwort = await fetch(`bilder/texturen/${name}.webp`);
  if (!antwort.ok) throw new Error(`Textur fehlt: ${name}`);
  const adresse = URL.createObjectURL(await antwort.blob());
  const b = new Image();
  await new Promise((gut, schlecht) => {
    b.onload = gut;
    b.onerror = () => schlecht(new Error(`Textur unlesbar: ${name}`));
    b.src = adresse;
  });
  geladen.set(name, b);
}

export const ladeBilder = () => Promise.all(NAMEN.map((n) => lade(n).catch((e) => console.warn(e.message))));
