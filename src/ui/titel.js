// Blendet beim Betreten eines Levels seinen Namen groß ein.
const feld = document.getElementById('titel');

export function zeigeTitel(name) {
  feld.textContent = name;
  feld.classList.remove('an');
  feld.offsetWidth; // Neustart der Animation erzwingen
  feld.classList.add('an');
}
