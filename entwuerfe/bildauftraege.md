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

## Gegenstände

Gemalt von `werkzeuge/male-gegenstaende.py`, Format nach der Größe im Beutel (`feld`). Zusatz zu jedem Auftrag:

> one single object, centered, complete object visible with margin, dark fantasy role playing game inventory item, painterly pre-rendered 3D look of around the year 2000, worn, scratched, dented, fine detail, strong warm key light from upper left, cold blue rim light from the right, plain flat medium grey background, no hands, no person, no text, no frame

| Datei | Auftrag |
| --- | --- |
| `schwert.png` | short medieval sword standing vertically, point up, plain nicked steel blade, simple iron crossguard, worn brown leather grip, round pommel |
| `breit.png` | broad heavy medieval sword standing vertically, point up, wide steel blade with a deep fuller, brass crossguard with flared ends, dark leather grip |
| `richt.png` | huge two-handed executioner sword standing vertically, very wide long blade with a flat blunt squared tip, engraved line, dried blood stains, long grip wrapped in black leather, heavy iron crossguard |
| `axt.png` | one-handed war axe standing vertically, blade at the top, crescent steel axe head with chipped edge, dark ash wood shaft with iron bands |
| `spalter.png` | massive double-bladed miner war axe standing vertically, blades at the top, pale steel edges crusted with white salt crystals, thick shaft wrapped in rope |
| `hammer.png` | massive two-handed war hammer, T shape, standing vertically, very large wide horizontal hammer head at the top made of one rectangular dark iron block with a bronze bell shaped striking face on one side, thick wooden handle with leather wrap |
| `kloeppel.png` | medieval mace weapon made from a church bell clapper, standing vertically, big heavy round iron ball at the top, long tapering forged iron handle, leather grip, iron ring at the bottom, rust and verdigris |
| `armbrust.png` | medieval crossbow weapon, lying flat, seen from directly above, thick solid walnut wood stock pointing up, short strong curved steel bow mounted crosswise at the top end like the letter T, tight bowstring, iron stirrup at the top, trigger, fully assembled |
| `harpune.png` | huge heavy siege crossbow weapon, lying flat, seen from directly above, massive dark wood stock pointing up, very thick curved iron bow mounted crosswise at the top end like the letter T, tight rope bowstring, loaded with a barbed iron harpoon bolt, tarred rope wrapped around the stock |
| `klingen.png` | a pair of two slender curved daggers crossed in an X, points up, polished mirror steel blades, thin black leather grips |
| `scherben.png` | a pair of two long daggers crossed in an X, points up, blades made of jagged broken mirror glass shards bound with silver wire, dark grips |
| `stab.png` | very long thin wooden ritual staff standing vertically, gnarled twisted top holding small bone charms on cords, carved notches, old dark wood |
| `sternstab.png` | very long thin dark blue wooden wizard staff standing vertically, at the top a brass armillary ring with a small glowing pale blue star crystal, brass fittings |
| `schild.png` | round wooden shield seen from the front, oak planks with iron rim and dented iron boss in the centre, axe marks |
| `eisen.png` | iron heater shield seen from the front, pointed bottom, riveted steel rim, scratched dark steel face with faded ochre paint cross band |
| `turm.png` | tall rectangular tower shield seen from the front, thick dark iron plates, big rivets, embossed eye symbol in the centre, moss and dents |
| `helm.png` | simple medieval norman iron helmet, conical dome, one straight nose guard plate at the front, seen in three-quarter view, empty, dented steel, brass rim with rivets, open face |
| `visier.png` | closed knight great helm with pointed visor seen in three-quarter view, narrow eye slit, breathing holes, blackened steel, empty |
| `harnisch.png` | empty chainmail shirt with short sleeves seen from the front, dense iron rings, leather collar and belt |
| `platte.png` | empty steel plate armour breastplate with shoulder plates seen from the front, engraved dark steel, leather straps, scratches |
| `hand.png` | a pair of two brown leather gloves lying side by side, fingers pointing up, thick stitching, worn creases |
| `faust.png` | a pair of two steel plate gauntlets side by side, fingers pointing up, articulated finger plates, rivets, flared cuffs |
| `stiefel.png` | a pair of two tall brown leather boots side by side, standing, side view, buckles, muddy soles |
| `schienen.png` | a pair of two steel plate armour boots with greaves side by side, standing, side view, articulated foot plates, leather straps |
| `ring.png` | one single finger ring, jewelry, round circular gold band with open hole in the middle, a small dark red gemstone set on top, old worn gold, three-quarter view, macro close-up |
| `amulett.png` | one round bronze amulet pendant with a green stone in the centre hanging on a short thin chain, old engraved metal, close-up |
| `trank.png` | small round glass potion bottle filled with glowing blood red liquid, cork stopper, leather cord around the neck, close-up |
| `mana.png` | small round glass potion bottle filled with glowing deep blue liquid, cork stopper, silver wire around the neck, close-up |
| `rolle.png` | rolled old parchment scroll tied with a red cord and a red wax seal, torn edges, lying diagonally, close-up |
| `juwel.png` | one large cut blue sapphire gemstone, sharp facets, inner glow, close-up |
| `tiefe.png` | legendary massive two-handed war hammer, T shape, standing vertically, very large wide horizontal hammer head at the top made from a cracked ancient bronze bell lying on its side, deep amber light glowing from the crack, dark runes, thick black handle wrapped with chain |
| `eid.png` | legendary broad sword standing vertically, point up, blade visibly broken and reforged with a glowing red seam, golden crossguard shaped like two praying hands, black grip |
| `witwe.png` | legendary elegant war axe standing vertically, blade at the top, axe head of translucent white salt crystal with a pale steel edge, black mourning ribbon tied to the dark shaft |
| `kuss.png` | legendary crossbow weapon, lying flat, seen from directly above, thick stock of living gnarled wood pointing up, short curved bow of thorny branches mounted crosswise at the top end like the letter T, tight bowstring, green leaves, small dark red roses and long thorns growing from it |
| `schwestern.png` | legendary pair of two long thin daggers crossed in an X, points up, one blade bright mirror silver, the other blade matte black, white and black grips |
| `stern.png` | legendary very long thin black staff standing vertically, at the top a claw of silver holding a floating bright white star, tiny stars inlaid in the shaft |
| `hirtenlied.png` | legendary very long shepherd crook staff standing vertically, curled top, pale wood, small brass bell and a glowing honeycomb hanging in the curl |
| `ertrunken.png` | legendary empty plate armour breastplate with shoulder plates seen from the front, drowned look, wet dark teal metal, barnacles, seaweed hanging, dripping water |
| `kettenbruder.png` | legendary empty chainmail shirt seen from the front, made of thick heavy black chains and rings, small engraved name tags, big iron padlock on the chest |
| `tuer.png` | legendary shield seen from the front made from an old wooden house door, planks, iron hinges, heavy door knocker ring in the centre, deep claw marks |
| `laterne.png` | legendary crown helmet seen in three-quarter view, iron circlet with a small lit glass lantern on the forehead and short candle spikes, warm golden light |
| `faehrmann.png` | legendary pair of two long dark gloves side by side, fingers pointing up, made of wet black eel skin with pale bone knuckles and rope cuffs |
| `jahre.png` | legendary pair of two very old travel boots side by side, standing, side view, patched leather, wrapped cloth, small map engravings burned into the leather, faint golden glow from the soles |
| `konvent.png` | one single finger ring, jewelry, heavy silver signet ring, round circular band with open hole in the middle, flat engraved round seal on top showing an eye, three-quarter view, macro close-up |
| `herzfaden.png` | one single finger ring, jewelry, thin round circular band with open hole in the middle, braided from dark red glowing thread, tiny red heart shaped gemstone on top, three-quarter view, macro close-up |
| `auge.png` | legendary round dark gold amulet pendant on a short chain, in the centre a living amber reptile eye with a slit pupil, close-up |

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

## Helme von vorn und hinten

Aus diesen Bildern formt `werkzeuge/figuren/` die Helme, die der Held im Spiel trägt (`<name>-vorn`, `<name>-hinten` in
`entwuerfe/figuren/malerei/`). Gemalt werden sie mit `werkzeuge/figuren/male_helme.py`,
das die glatte Rückseite von `helm` und `visier` aus der Vorderseite gewinnt.

> single object, perfectly symmetrical, straight level view, dark fantasy game item, painted realism, worn metal with scratches and dents, soft even light, plain flat light grey background, no person, no text

| Datei | Gegenstand |
| ----- | ---------- |
| `helm-vorn.png` | norman iron helmet seen exactly from the front, conical dome, one straight nose guard plate in the middle, open dark face, brass rim with rivets |
| `visier-vorn.png` | closed knight great helm seen exactly from the front, pointed visor with one narrow horizontal eye slit and breathing holes, blackened steel |
| `laterne-vorn.png` | iron crown helmet seen exactly from the front, round iron skull cap with a small lit golden glass lantern on the forehead and a ring of short candle spikes, open face |
| `laterne-hinten.png` | iron crown helmet seen exactly from behind, round iron skull cap reaching down to the neck, a ring of short candle spikes |

## Helden in jedem Kleid

Gemalt von `werkzeuge/figuren/male_helden.py`. Vorlage ist das alte Bild der Klasse von vorn, so bleibt jede Figur sie selbst.
Jeder Auftrag besteht aus: wer, ohne was in den Händen, und was sie trägt. Rücken und rechte Seite malt die KI danach passend
zum geformten Körper, die linke Seite ist das Spiegelbild, außer bei `schief`. Zusatz zu jedem Bild:

> plain flat grey background, soft even neutral white studio light, no coloured light, no blue rim light, no shadow on the ground, highly detailed dark fantasy game character, sharp fine details, realistic materials

| Klasse | Wer | Ohne | Eigenes Kleid | Unter der Rüstung |
| --- | --- | --- | --- | --- |
| `glockenschmied` | the same massive bearded blacksmith man with the same face and the same pale light skin | the hammer | the same dark leather apron, bronze shoulder plates, bare muscular pale arms and brown boots, the big bronze bell strapped behind his left shoulder | dirty dark brown trousers and worn brown boots, no apron, the big bronze bell strapped behind his left shoulder |
| `spiegeltaenzer` | the same woman with the same face, half mirror mask and long black hair | swords | the same black leather coat with mirror shard shoulders, black trousers and boots | her black leather coat with long sleeves, black trousers and boots |
| `dornenjaeger` | the same hooded hunter man with a green scarf over his mouth | the crossbow | the same bark and leather armour overgrown with ivy, trousers, knee plates and brown boots | dirty dark olive trousers and worn brown boots, no bark, with the same dark brown leafy hood and a little ivy |
| `gezeitenruferin` | the same woman with the same face, dark hair and bronze headband | the glass orb | the same teal wrap dress with verdigris bronze shoulder plates and salt crystals at the hem | her long teal dress with salt crystals at the hem |
| `schwarmhirte` | the same old man with the same face, straw hat and veil | the staff and the lantern | the same grey robe with honeycomb chest plate and brown belt | his long grey robe |
| `sternenleser` | the same old man with the same face, long white beard and brass ring crown | floating stones | the same long dark blue robe embroidered with golden star constellations | his long dark blue robe embroidered with golden star constellations |

| Kleid | Rüstung |
| --- | --- |
| `harnisch` | a dense dark iron chainmail hauberk with short sleeves reaching to the hips, leather collar and wide leather belt |
| `platte` | full knight plate armour of dark weathered blackened steel with scratches, soot and worn engraving: a dark steel breastplate covering chest and belly, large layered steel pauldrons, steel bracers, steel tassets over the hips |

## Einzelne Klingen

Auf den Bildern im Beutel kreuzen sich die Klingen eines Paares. Für die Hand ist jede noch einmal allein gemalt, mit
`werkzeuge/male-gegenstaende.py`:

| Datei | Auftrag |
| --- | --- |
| `klingen-rechts.png` | a single slender curved dagger standing vertically, point up, polished mirror steel blade, thin black leather grip, small steel crossguard |
| `scherben-rechts.png` | a single long dagger standing vertically, point up, blade made of jagged broken mirror glass shards bound with silver wire, dark wrapped grip |
| `schwestern-rechts.png` | a single long thin dagger standing vertically, point up, bright mirror silver blade with fine engraving, white grip, silver crossguard |
| `schwestern-links.png` | a single long thin dagger standing vertically, point up, matte black blade with fine engraving, black grip, black crossguard |
