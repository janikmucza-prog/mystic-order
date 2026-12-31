// Fähigkeiten als Bausteine mit gleichem Anschluss: { mana, abklingzeit, wirke(k) }.
// Neue Fähigkeit: hier eintragen, Knopf mit data-s="name" in index.html, Symbol in ui/symbole.js.
// k liefert: werte, naheGegner(radius), schaden(gegner, menge), effekt(art), wuerfle, schlag(), trank().
export const FAEHIGKEITEN = {
  hieb: {
    mana: 0,
    abklingzeit: 450,
    wirke: (k) => {
      k.schlag();
      k.naheGegner(1.8).forEach((m) => k.schaden(m, k.wuerfle(...k.werte.dmg)));
    },
  },
  feuer: {
    mana: 20,
    abklingzeit: 2500,
    wirke: (k) => {
      k.effekt('feuer');
      k.naheGegner(3.2).forEach((m) => k.schaden(m, k.wuerfle(14, 20) + k.werte.ene * 0.6));
    },
  },
  frost: {
    mana: 15,
    abklingzeit: 3500,
    wirke: (k) => {
      k.effekt('frost');
      k.naheGegner(3.2).forEach((m) => {
        m.cold = 3;
        k.schaden(m, k.wuerfle(5, 9) + k.werte.ene * 0.3);
      });
    },
  },
  trank: { mana: 0, abklingzeit: 1500, wirke: (k) => k.trank() },
};
