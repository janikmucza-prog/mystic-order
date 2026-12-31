// Die drei Fluten: höhere Schwierigkeitsgrade derselben Reise. Reihenfolge = Platz in der Liste.
// Felder: name, aufschlag (so viele Schwierigkeitsgrade kommen auf jedes Level), glueck (vervielfacht Chancen auf Besonderes), satz
export const FLUTEN = [
  { name: 'Ebbe', aufschlag: 0, glueck: 1, satz: 'Das Wasser steht tief. So hast du die Marsch kennengelernt.' },
  {
    name: 'Flut',
    aufschlag: 7,
    glueck: 1.4,
    satz: 'Alles, was im Schlick lag, kommt hoch und ist wütend. Es trägt bessere Beute.',
  },
  {
    name: 'Sturmflut',
    aufschlag: 14,
    glueck: 1.9,
    satz: 'Niemand kam je von ihr zurück. Was einzigartig ist, liegt dort am ehesten.',
  },
];
