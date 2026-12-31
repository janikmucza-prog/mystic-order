// Kleine HTML-Bausteine für alle Fenster. Gegenstände zeichnet ui/stuecke.js.
export function el(tag, klasse, html) {
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (html != null) e.innerHTML = html;
  return e;
}

export function knopf(text, klasse, beiTipp) {
  const b = el('button', klasse, text);
  b.onclick = beiTipp;
  return b;
}
