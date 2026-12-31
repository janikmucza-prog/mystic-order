# Bildaufträge für den Bildgenerator

Fertige Texte für FLUX.2 klein über Cloudflare Workers AI. `werkzeuge/erzeuge-bilder.js` liest sie direkt aus dieser Datei. Alle Motive sind eigene Entwürfe für Mystic Order.
In Aufträgen keine Spiele, Marken oder Künstler nennen. Englisch, weil Bildmodelle das meist genauer umsetzen.

## Grundstil für Figuren (an jeden Figurenauftrag anhängen)

> original dark fantasy character, full body, standing, three-quarter view from slightly above, realistic human proportions, natural weight shift, pre-rendered 3D look of around the year 2000, worn materials, dirt, scratches, muted earth colours, strong warm key light from upper left, cold rim light, deep shadows, plain flat dark grey background, no text, no logo, no border

Format: 768×1152, je Figur 4 Varianten mit festem Startwert (seed).

## Figuren

| Datei | Auftrag |
| --- | --- |
| `glockenschmied.png` | massive bearded bell founder, scorched leather apron, layered bronze shoulder plates, bare scarred arms, huge iron block hammer, a cracked bronze bell strapped to his back, faint amber light inside the crack |
| `gezeitenruferin.png` | tall solemn woman, heavy wet layered teal robe, hem crusted with white salt crystals, copper circlet with small hanging plumb weights, verdigris shell-shaped shoulder pieces, a floating sphere of water above her raised hand |
| `dornenjaeger.png` | lean crouching hunter, armour made of overlapping bark plates, leaf-covered hood, cloth over the mouth, small crossbow mounted on the left forearm, a living thorn vine growing out of his right shoulder |
| `schwarmhirte.png` | old beekeeper-like shepherd, wide bent straw hat with torn veil, long grey cloak, chest armour of wax honeycomb plates, tall wooden crook with a hanging brass cage of glowing insects |
| `spiegeltaenzer.png` | slender duelist in blackened leather, shards of broken mirror set into shoulders and chest, half mask of cracked mirror glass, two long narrow mirror-steel blades pointing down |
| `sternenleser.png` | gaunt dark-skinned seer with grey beard, crown of tilted brass rings, heavy midnight blue robe embroidered with a star chart in dull gold thread, small stones orbiting his raised hand |

## Kachelbare Texturen

Zusatz: `seamless tileable texture, straight top view, even lighting, no shadows, no text`, Format 1024×1024.

| Datei | Auftrag |
| --- | --- |
| `boden-halle.png` | worn irregular slate flagstones, damp joints, fine cracks, traces of salt |
| `mauer-halle.png` | old rough dark stone blocks, crumbling mortar, thin moss |
| `leder.png` | dark cracked leather, scuffed, oil stains |
| `tuch.png` | coarse woven wool, faded, dirt stains, light grey so it can be tinted |
| `rinde.png` | dry deep-furrowed tree bark |
| `bronze.png` | tarnished hammered bronze, verdigris in the dents |
| `eisen.png` | dark forged iron, scratches, light rust |

## Einbau

- Texturen ersetzen die berechneten Muster in `src/grafik/figuren/koerperteile.js` und `src/grafik/texturen.js`.
- Figurenbilder werden freigestellt und können in der Klassenwahl die 3D-Figuren ersetzen.
  Haut- und Tuchfarbe gehen dann nur noch über Farbmasken oder eigene Bildvarianten.
- Fürs laufende Spiel bleiben 3D-Figuren sinnvoll: Sie brauchen 8 Richtungen und Bewegungen, die ein
  Bildgenerator nicht zuverlässig gleich aussehen lässt.
