# Alle Figuren, die einen Bilderbogen bekommen. Neue Figur: in eine der Dateien hier eintragen.
from gestalten.bestien import BESTIEN
from gestalten.gegner import GEGNER
from gestalten.kaempfer import KAEMPFER
from gestalten.wesen import WESEN
from gestalten.zauberer import ZAUBERER

FIGUREN = {**KAEMPFER, **ZAUBERER, **GEGNER, **BESTIEN, **WESEN}
