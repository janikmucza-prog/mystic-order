# Anmeldung der Modelle: Name: (Bauplan, Bildweite in Feldern, Höhe der Bildmitte). Wesen bekommen True für die Angriffshaltung.
from . import dorf as d
from . import kloster as k
from . import leib as l
from . import leute as b
from . import natur as n
from . import strand as s
from . import wesen as w

OBJEKTE = {
    'baum-1': (lambda: n.baum(3), 4.6, 1.5),
    'baum-2': (lambda: n.baum(11, 3.0, -0.2), 4.8, 1.7),
    'baum-3': (lambda: n.baum(23, 2.9, 0.1, n.gehaengter), 4.8, 1.6),
    'dornen': (lambda: n.dornen(4), 2.6, 0.3),
    'schilf': (lambda: n.schilf(2), 2.6, 0.8),
    'salznadel': (lambda: n.salznadel(6), 3.4, 1.1),
    'kaefig': (n.kaefig, 3.6, 1.4),
    'rumpf-1': (lambda: s.rumpf(5), 6.2, 1.0),
    'rumpf-2': (lambda: s.rumpf(9, 3.6, 0.85, 1.2, 0.5, -0.55, -1.2), 5.4, 0.9),
    'mast': (s.mast, 4.8, 1.6),
    'anker': (s.anker, 3.2, 0.9),
    'pfahlhaus': (s.pfahlhaus, 4.6, 1.4),
    'laterne': (s.laterne, 3.0, 1.0),
    'wegweiser': (s.wegweiser, 2.8, 0.9),
    'kreuze': (k.kreuze, 2.6, 0.5),
    'statue': (k.statue, 3.0, 0.9),
    'kerzen': (k.kerzen, 2.0, 0.4),
    'glocke': (k.glocke, 4.0, 0.7),
    'altar': (k.altar, 3.0, 0.7),
    'leuchtfeuer': (k.leuchtfeuer, 5.0, 1.6),
    'rippe-1': (lambda: l.rippe(1), 4.6, 1.4),
    'rippe-2': (lambda: l.rippe(4, 2.2), 4.0, 1.1),
    'knolle': (l.knolle, 3.0, 0.4),
    'dorn': (l.dorn, 2.2, 0.5),
    'langhaus': (d.langhaus, 6.4, 1.7),
    'marktstand': (d.marktstand, 3.6, 0.9),
    'esse': (d.esse, 4.2, 1.1),
    'truhe': (d.truhe, 2.2, 0.35),
    'salzbrunnen': (d.salzbrunnen, 3.6, 1.0),
    'faehrboot': (d.faehrboot, 5.6, 0.5),
    'fischgestell': (d.fischgestell, 3.4, 0.8),
    'pfahl': (d.pfahl, 1.8, 0.1),
    'heilerin': (b.heilerin, 2.4, 0.85),
    'schmied': (b.schmied, 2.4, 0.85),
    'faehrmann': (b.faehrmann, 3.0, 1.1),
}
WESEN = {
    'laternengeist': (w.laternengeist, 3.4, 1.2),
    'rippenspinne': (w.rippenspinne, 3.0, 0.6),
    'nebelqualle': (w.nebelqualle, 3.4, 1.1),
    'kokon': (w.kokon, 3.2, 0.7),
    'herz': (w.herz, 6.4, 1.8),
}
