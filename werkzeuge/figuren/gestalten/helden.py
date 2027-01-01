# Wie sich die Helden bewegen. Gelenke und Haut kommen aus gelenke.py und rundum.py, alle Felder erklärt bausteine.py.
HELDEN = {
    'glockenschmied': dict(gang='rennen', anders=dict(weite=0.95), arme=dict(r=0.6, l=0.6)),
    'spiegeltaenzer': dict(gang='rennen', anders=dict(tief=0.03, hub=0.1), arme=dict(r=0.55, l=0.55)),
    'dornenjaeger': dict(gang='rennen', arme=dict(r=0.5, l=0.5)),
    'gezeitenruferin': dict(gang='eilen', anders=dict(weite=0.8, hub=0.03), robe=0.75, arme=dict(r=0.4, l=0.4)),
    'schwarmhirte': dict(gang='eilen', anders=dict(weite=0.8, hub=0.03), robe=0.6, arme=dict(r=0.4, l=0.4)),
    'sternenleser': dict(gang='eilen', anders=dict(weite=0.8, hub=0.03), robe=0.75, arme=dict(r=0.4, l=0.4)),
}
KLEIDER = ('grund', 'harnisch', 'platte')  # ohne Rüstung und je Rüstungsart, dieselben Namen wie in src/daten/tracht.js
HOCH = 230  # Körperhöhe im Bogen in Bildpunkten, so fein zeigt sie das iPad
