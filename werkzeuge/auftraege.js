// Liest die Bildaufträge aus entwuerfe/bildauftraege.md: je Abschnitt Format, Stilzusatz und Tabelle.
const FORMATE = {
  Figuren: [768, 1152],
  Monster: [768, 768],
  Ritter: [768, 1152],
  Objekte: [512, 512],
  'Kachelbare Texturen': [1024, 1024],
  Leveltexturen: [1024, 1024],
  Kulisse: [1152, 1152],
};
const OBJEKTSTIL =
  'single game prop, dark fantasy, seen from slightly above at an isometric angle, whole object visible, realistic pre-rendered 3D look of around the year 2000, worn, dirty, muted colours, warm key light from upper left, plain flat dark grey background, no text';

// Weitere Ansichten entstehen nach dem fertigen Vorderbild als Vorlage
export const ANSICHTEN = {
  hinten:
    'The same creature or character as in the reference image, now seen from behind in back view, turned away from the viewer, walking away, face not visible, holding the same weapon',
  schlag:
    'The same creature or character as in the reference image in the middle of a powerful attack, weapon or arms raised high to strike forward, dynamic pose, facing the viewer',
};
export const ANSICHTSTIL =
  'identical outfit, body, materials and colours as the reference image, full body completely visible, game sprite, seen slightly from above, plain flat dark grey background, no text';

export function leseAuftraege(text) {
  const stil = text.match(/^> (.+)$/m)[1];
  const kachel = text.match(/Zusatz: `(.+?)`/)[1];
  const zusatz = { Figuren: stil, Monster: stil, Ritter: stil, Objekte: OBJEKTSTIL, Kulisse: '' };
  return text.split(/^## /m).flatMap((teil) => {
    const art = teil.split('\n')[0].trim();
    if (!FORMATE[art]) return [];
    const [breite, hoehe] = FORMATE[art];
    return [...teil.matchAll(/^\| `(.+?\.png)` \| (.+?) \|$/gm)].map(([, datei, was]) => ({
      datei,
      art,
      prompt: [was, zusatz[art] ?? kachel].filter(Boolean).join(', '),
      breite,
      hoehe,
    }));
  });
}
