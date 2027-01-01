// Wie Gegenstände am Helden aussehen: wie lang sie sind, wo er sie hält und wie dick sie sind. Das Aussehen selbst kommt
// aus dem Bild des Gegenstands. Neuer Gegenstand = eine neue Zeile, Einzigartige erben von ihrer Art.
// Alle Längen in Körperhöhen. Waffen: haltung (siehe werkzeuge/figuren/haltungen.py), lang, griff (Stelle am Stiel, 0: Ende),
// dick, rund (wie schnell sie zur Mitte hin dicker werden), paar: das Bild zeigt zwei gekreuzte Klingen
export const WAFFEN = {
  schwert: { haltung: 'eine', lang: 0.42, griff: 0.11, dick: 0.011 },
  breit: { haltung: 'eine', lang: 0.5, griff: 0.11, dick: 0.013 },
  richt: { haltung: 'zwei', lang: 0.7, griff: 0.1, dick: 0.015 },
  axt: { haltung: 'eine', lang: 0.5, griff: 0.14, dick: 0.018 },
  spalter: { haltung: 'zwei', lang: 0.64, griff: 0.16, dick: 0.02 },
  hammer: { haltung: 'zwei', lang: 0.58, griff: 0.14, dick: 0.08, rund: 1 },
  kloeppel: { haltung: 'zwei', lang: 0.6, griff: 0.16, dick: 0.07, rund: 1.1 },
  armbrust: { haltung: 'schuss', lang: 0.46, griff: 0.16, dick: 0.022 },
  harpune: { haltung: 'schuss', lang: 0.54, griff: 0.16, dick: 0.026 },
  klingen: { haltung: 'doppel', lang: 0.44, griff: 0.13, dick: 0.01, paar: true },
  scherben: { haltung: 'doppel', lang: 0.47, griff: 0.13, dick: 0.013, paar: true },
  stab: { haltung: 'stab', lang: 0.95, griff: 0.5, dick: 0.03, rund: 1 },
  sternstab: { haltung: 'stab', lang: 1.02, griff: 0.48, dick: 0.03, rund: 1 },
};

// wölbung: so weit steht die Mitte vor
export const SCHILDE = {
  schild: { lang: 0.3, dick: 0.016, woelbung: 0.03 },
  eisen: { lang: 0.38, dick: 0.016, woelbung: 0.035 },
  turm: { lang: 0.5, dick: 0.02, woelbung: 0.02 },
};

// gross: Breite gegen den Kopf
export const HELME = { helm: { gross: 1 }, visier: { gross: 1.04 }, laterne: { gross: 1.05 } };

// dick: so weit liegt die Hülle über dem Körper, glatt: so stark verschwinden die Falten darunter,
// stahl: so viel Farbe verliert das Bild (0 bis 1), hell: Helligkeit, aermel: Anteil des bedeckten Oberarms, saum: so weit reicht sie unter die Hüfte
export const RUESTUNGEN = {
  harnisch: { dick: 0.009, glatt: 4, stahl: 0.5, hell: 0.95, aermel: 0.62, saum: 0.1 },
  platte: { dick: 0.02, glatt: 14, stahl: 0.75, hell: 0.85, aermel: 0.3, saum: 0.03 },
};
export const HANDSCHUHE = {
  hand: { dick: 0.005, ab: 0.55 },
  faust: { dick: 0.012, glatt: 3, stahl: 0.7, hell: 0.85, ab: 0.35 },
};
export const STIEFEL = {
  stiefel: { dick: 0.007, glatt: 2, ab: 0.35 },
  schienen: { dick: 0.013, glatt: 5, stahl: 0.7, hell: 0.85, ab: 0.05 },
};
