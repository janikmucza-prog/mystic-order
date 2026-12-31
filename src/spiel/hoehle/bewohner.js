// Verteilt Gegner, Schatztruhen und Beute auf die Räume einer Höhle.
export function bevoelkere(z, plan, platz, [art, zug, name]) {
  const alles = { rudel: [], gegner: [], schaetze: [], beute: [] };
  const mitte = (raum) => platz.suche([raum.x, raum.y], raum.r * 0.5, 0.5) || platz.naechstes(raum);
  const hinten = (raum) => {
    const p =
      platz.suche([raum.x, raum.y], raum.r * 0.8, 0.7) || platz.suche([raum.x, raum.y], raum.r, 0.4) || mitte(raum);
    platz.belege(...p);
    return p;
  };
  for (const raum of plan.raeume) {
    const { rudel, einzeln = [], schatz, beute } = raum.teil;
    if (rudel) alles.rudel.push([...mitte(raum), rudel[0], z.ganz(rudel[1], rudel[2])]);
    for (const gegner of einzeln) alles.gegner.push([...mitte(raum), gegner]);
    if (schatz) alles.schaetze.push([...hinten(raum), schatz]);
    if (beute) alles.beute.push([...hinten(raum), ...beute]);
  }
  return { ...alles, elite: [[...mitte(plan.ende), art, zug, name]] };
}
