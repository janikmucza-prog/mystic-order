// Maße aller Bilder: Größe, Standpunkt und Blickrichtung. Die Werkzeuge schreiben sie nach bilder/*/masse.json.
export const masse = {
  figuren: {}, // Figur -> { blick, Ansicht: [Breite, Höhe, Fußmitte, Anteil unter dem Standpunkt] } in Körperhöhen
  objekte: {}, // Objekt -> { hoehe in der Welt, unten, breite, fuss } als Anteil der Höhe
};

const lade = async (ordner) => (await fetch(`bilder/${ordner}/masse.json`)).json();

export async function ladeMasse() {
  [masse.figuren, masse.objekte] = await Promise.all([lade('figuren'), lade('objekte')]);
}
