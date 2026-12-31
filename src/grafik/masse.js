// Maße aller Bilder: Größe, Standpunkt und Ausschnitte. Die Werkzeuge schreiben sie nach bilder/*/masse.json.
export const masse = {
  figuren: {}, // Figur -> { hoehe in Bildpunkten, weite je Doppelschritt, ablaeufe: { steht, geht, schlag, zuckt, faellt } }, siehe figuren/bogen.js
  objekte: {}, // Objekt -> { hoehe in der Welt, unten, breite, fuss } als Anteil der Höhe
};

const lade = async (ordner) => (await fetch(`bilder/${ordner}/masse.json`)).json();

export async function ladeMasse() {
  [masse.figuren, masse.objekte] = await Promise.all([lade('figuren'), lade('objekte')]);
}
