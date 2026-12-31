// Anschluss zwischen Spiellogik und Anzeige.
// Die Logik meldet, was passiert ist. Die Anzeige hört zu. So kennt die Logik keine Oberfläche.
const hoerer = {};

export function bei(name, fn) {
  (hoerer[name] ||= []).push(fn);
}

export function melde(name, daten) {
  (hoerer[name] || []).forEach((fn) => fn(daten));
}
