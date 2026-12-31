// Alle Boni, die Fähigkeiten dem Helden geben: [Anzeigename, Einheit, Höchstwert]. Verrechnet werden sie in spiel/werte.js und spiel/kampf.js.
export const BONI = {
  schaden: ['Schaden', '%'],
  waffe: ['Waffenschaden', '%'],
  zauber: ['Zauberschaden', '%'],
  gift: ['Giftschaden', '%'],
  diener: ['Leben und Schaden der Diener', '%'],
  krit: ['Chance auf doppelten Schaden', '%', 60],
  eile: ['Angriffstempo', '%', 75],
  tempo: ['Lauftempo', '%', 60],
  def: ['Verteidigung', ''],
  schutz: ['weniger erlittener Schaden', '%', 80],
  ausweichen: ['Chance auszuweichen', '%', 50],
  dornen: ['Nahkampfschaden zurückgeworfen', '%'],
  leben: ['Höchstleben', '%'],
  mana: ['Höchstmana', '%'],
  heilt: ['Leben je Sekunde', ''],
  manaquell: ['Mana je Sekunde', ''],
  raub: ['des Schadens als Leben', '%', 25],
  manaschild: ['des Schadens trifft dein Mana', '%', 80],
};

// Zahlen einer Fähigkeit (Feld zahlen): [Anzeigename, Einheit]
export const ZAHLEN = {
  dauer: ['Dauer', ' s'],
  radius: ['Umkreis', ' Felder'],
  anzahl: ['Ziele', ''],
  treffer: ['Treffer', ''],
  diener: ['Diener', ''],
  dienerleben: ['Leben je Diener', ''],
  heilung: ['Heilung', ' % deines Lebens'],
  fluch: ['Gegner erleiden mehr Schaden', ' %'],
  schwach: ['Gegner schlagen schwächer', ' %'],
  krit: ['Chance auf doppelten Schaden', ' %'],
  anteil: ['Verlust des jetzigen Lebens', ' %'],
};
