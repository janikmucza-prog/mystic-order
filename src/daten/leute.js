// Wen und was man in der Siedlung ansprechen kann. Neue Person: Eintrag hier, Bild in bilder/objekte/, Platz im Level unter leute.
// Felder: name, amt, bild (bilder/objekte/), reden (wechselnde Sätze) und was es dort gibt:
//   heilt, immer [art] (geht nie aus), auswahl { arten, anzahl } (gewürfelte Ware), fluten (Wahl der Schwierigkeit), lagert (Truhe)
export const LEUTE = {
  heilerin: {
    name: 'Wenna Kahl',
    amt: 'Heilerin',
    bild: 'heilerin',
    heilt: true,
    immer: ['trank', 'mana', 'rolle'],
    auswahl: { arten: ['ring', 'amulett', 'stab', 'sternstab'], anzahl: 3 },
    reden: [
      'Halt still. So. Die Wunde ist zu, die Erinnerung daran behältst du leider.',
      'Früher kamen sie mit Husten zu mir. Heute wachsen ihnen Salzkristalle aus den Augen.',
      'Der Konvent verteilt Brot an die Armen. Frag dich, warum er vorher ihre Brunnen gezählt hat.',
      'Mein Wasser hole ich im Morgengrauen von weit draußen. Aus unserem Brunnen trinkt nur noch das Salz.',
    ],
  },
  schmied: {
    name: 'Bram Rostfuß',
    amt: 'Schmied',
    bild: 'schmied',
    auswahl: {
      arten: (
        'schwert breit richt axt spalter hammer kloeppel armbrust harpune klingen scherben ' +
        'schild eisen turm helm visier harnisch platte hand faust stiefel schienen'
      ).split(' '),
      anzahl: 10,
    },
    reden: [
      'Alles hier rostet, bevor es abkühlt. Kauf, solange es noch glänzt.',
      'Zeig her, was du aus der Marsch schleppst. Ich frage nicht, wem es gehört hat.',
      'Der Konvent wollte Ketten von mir. So dick wie dein Bein. Für welches Tier, sagte keiner.',
      'Wer da draußen fällt, lässt sein Eisen liegen. Hol es dir zurück, bevor es das Salz tut.',
    ],
  },
  faehrmann: {
    name: 'Ohm Teek',
    amt: 'Fährmann',
    bild: 'faehrmann',
    fluten: true,
    reden: [
      'Wohin du gehst, ist deine Sache, dafür liegen die Steine. Ich sage dir nur, wann das Wasser kommt.',
      'Leise jetzt. Unter uns schläft etwas, und es schläft schlecht.',
      'Das Licht im Leuchtturm brennt seit elf Jahren. Seit elf Jahren hat es keiner angezündet.',
      'Bezahlen? Behalt dein Gold. Bring mir lieber eine Nacht ohne Gesang aus dem Wasser.',
    ],
  },
  truhe: { name: 'Deine Truhe', bild: 'truhe', lagert: true },
};
