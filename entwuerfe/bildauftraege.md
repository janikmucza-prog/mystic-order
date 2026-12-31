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
| `dornenjaeger.png` | lean wary forest hunter standing upright with slightly bent knees, medieval world without firearms, armour of overlapping rough bark plates, deep hood sewn from leaves, cloth over the mouth, holding a wooden medieval crossbow with bow limbs and string in both hands, a living green thorn vine growing out of his right shoulder, tall leather boots |
| `schwarmhirte.png` | old beekeeper-like shepherd, wide bent straw hat with torn veil, long grey cloak, chest armour of wax honeycomb plates, tall wooden crook with a hanging brass cage of glowing insects |
| `spiegeltaenzer.png` | slender agile duelist with long black hair, tight blackened leather coat with torn tails, many large jagged shards of broken mirror sticking out of shoulders, chest and forearms, left half of the face covered by a cracked mirror mask and right half a bare pale human face, holding two long narrow mirror-steel blades pointing down |
| `sternenleser.png` | gaunt dark-skinned seer with grey beard, crown of tilted brass rings, heavy midnight blue robe embroidered with a star chart in dull gold thread, small stones orbiting his raised hand |

## Kachelbare Texturen

Zusatz: `seamless tileable texture, straight top view, even lighting, no shadows, no text`, Format 1024×1024.

| Datei | Auftrag |
| --- | --- |
| `boden-halle.png` | worn irregular slate flagstones, damp joints, fine cracks, traces of salt |
| `mauer-halle.png` | old rough dark stone blocks, crumbling mortar, thin moss |

## Kulisse

Format 1152×1152.

| Datei | Auftrag |
| --- | --- |
| `halle.png` | original dark fantasy interior, empty ancient stone hall seen straight from the front at eye level, symmetrical, massive rough pillars left and right, in the upper centre of the back wall one large round window with pale cold teal light and a plain empty disc, wide empty floor of worn slate flagstones in the foreground, one jagged glowing amber crack running through the floor from the back wall to the viewer, light mist, heavy shadows, muted colours, pre-rendered 3D look of around the year 2000, no people, no statues, no text, no symbols |

## Monster

Format 768×768. Stil wie bei den Figuren.

| Datei | Auftrag |
| --- | --- |
| `krustling.png` | small fast vermin monster, the size of a dog, low spiky crab-like body made of jagged white salt crystals grown around a grey skinless rodent, many thin sharp legs, one blind milky eye |
| `salzbrecher.png` | very broad heavy brute monster, hunched giant salt miner whose back, shoulders and right arm have grown into huge angular blocks of dirty white salt, tiny head sunk between the shoulders, torn leather straps, iron rings in the skin |
| `netzfischer.png` | tall very thin drowned fisherman monster whose hands have turned into torn hanging fishing nets with lead weights, grey wet skin, salt crust and barnacles, dull green rags, broken neck posture |
| `siegelbinder.png` | human cultist priest of a salt convent, long stained white robe with lead seals hanging on cords, tall iron frame with a burning ring of candles rising above his head, face hidden behind a flat lead plate, hands raised in ritual |
| `schlickkriecher.png` | flat lurking monster crawling on the ground, long human torso stretched out like a lizard, covered in dark wet mud and reeds, wide mouth without eyes, long arms with hooked fingers |
| `skelett.png` | undead skeleton soldier, yellowed cracked bones, remains of rusty chainmail and torn leather, chipped sword in the right hand, round broken wooden shield on the left arm |
| `kobold.png` | small wiry ash imp, charcoal black cracked skin with faint ember glow in the cracks, short curved horns, long claws, crouched aggressive posture, ragged loincloth |
| `brocken.png` | massive tomb guardian made of broken gravestones and burnt flesh, huge fists of rubble, hunched, chains around the chest, dull ember light deep between the stones |
| `mutter-lauge.png` | colossal boss monster, a towering bowed being wrapped in a long heavy mantle of thick white salt crust plates and frozen brine waterfalls that spreads over the ground, dark teal water glowing in the deep cracks, a tall crown of salt spires, face completely hidden behind smooth salt, two huge long arms of dripping brine, rusty ship anchors, chains and broken barrels hanging on her as shackles |

## Ritter

| Datei | Auftrag |
| --- | --- |
| `ritter.png` | weary knight in worn dented plate armour, torn dark red cloak, closed helmet, longsword in the right hand, heater shield with scratched paint on the left arm |

## Objekte

Format 512×512.

| Datei | Auftrag |
| --- | --- |
| `fass.png` | old wooden barrel with rusty iron hoops, stained planks |
| `saeule.png` | broken ancient stone pillar on a square base, cracked, rubble at the foot |
| `salzhaufen.png` | cluster of tall jagged dirty white salt crystals growing from the ground |
| `reuse.png` | wooden drying rack with torn fishing nets, woven fish traps and hanging dried fish |
| `wrack.png` | broken bow of a small rotten wooden boat stuck in mud, ribs exposed, salt crust |
| `siegelstein.png` | upright dark standing stone with a cracked round lead seal and faint amber light in the crack, iron chain around it |
| `treppe.png` | square stone opening in the ground with worn stone steps leading down into darkness, seen from above at an angle |
| `fackel.png` | iron tripod brazier with charred wood, not burning, no flame |

## Leveltexturen

| Datei | Auftrag |
| --- | --- |
| `boden-stollen.png` | mine floor of trampled grey rock and dirty white salt crust, small salt crystals in cracks |
| `mauer-stollen.png` | rough hewn mine wall of dark rock with thick bands of dirty white rock salt, chisel marks |
| `boden-marsch.png` | salt marsh ground, dark wet mud, cracked white salt crust, sparse dull grey green grass tufts |
| `mauer-marsch.png` | palisade wall of old weathered vertical wooden posts, salt stains, moss |

## Aus Blender statt aus der Bild-KI

Die Objekte und Wesen aus `werkzeuge/modelle/verzeichnis.py` sind Modelle, keine Bildaufträge:
`python werkzeuge/rendere.py <name>` (braucht das Paket `bpy`) schreibt Bild und Maße.
`python werkzeuge/male-boden.py <name>` rechnet die Böden Kruste, Strand, Wald, Leib und die Sole.

## Einbau

1. `werkzeuge/erzeuge-bilder.js` malt das Vorderbild. Das beste wird auf höchstens 500 Punkte verkleinert unter
   `entwuerfe/bilder/vorlage/<name>.png` abgelegt.
2. Mit `--ansichten` entstehen daraus Rücken und Angriff derselben Figur.
3. `werkzeuge/freistellen.py` schneidet Figuren und Objekte aus und schreibt `entwuerfe/figuren/malerei/`, `bilder/objekte/` und
   die `masse.json` daneben (Blickrichtung, Größen, Fußpunkt).
4. `werkzeuge/kachele.py` macht Boden und Mauern nahtlos (`bilder/texturen/`).

Aus Vorder- und Rückansicht macht `werkzeuge/figuren/` einen Körper und daraus den Bilderbogen in acht Richtungen mit allen
Bewegungen. Gespiegelt oder nachträglich verbogen wird nichts. Wie das geht, steht in `werkzeuge/figuren/LIESMICH.md`.
