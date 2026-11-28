#!/usr/bin/env python3
"""Ritaglia una schermata alla sola fotografia.

Uso:  python3 strumenti/ritaglia-schermate.py schermata.png assets/foto/originali/NOME.jpg

Toglie la barra in alto, il titolo, la didascalia e il fondo bianco: tiene il
blocco più alto di righe che non sono bianche. Gli angoli arrotondati li
toglie poi prepara-foto.py.
"""
import sys

import numpy as np
from PIL import Image


def ritaglia(origine, destinazione):
    im = Image.open(origine).convert("RGB")
    p = np.asarray(im)
    colorato = (p < 245).any(-1)                      # pixel che non sono fondo bianco
    righe = colorato.mean(1) > 0.5
    # il tratto continuo più lungo di righe "piene"
    migliore, inizio = (0, 0), None
    for y, piena in enumerate(list(righe) + [False]):
        if piena and inizio is None:
            inizio = y
        elif not piena and inizio is not None:
            if y - inizio > migliore[1] - migliore[0]:
                migliore = (inizio, y)
            inizio = None
    alto, basso = migliore
    colonne = np.where(colorato[alto:basso].mean(0) > 0.5)[0]
    sinistra, destra = int(colonne.min()), int(colonne.max()) + 1
    foto = im.crop((sinistra, alto, destra, basso))
    foto.save(destinazione, quality=95)
    print(f"{destinazione}: {foto.width}x{foto.height}")


if __name__ == "__main__":
    ritaglia(sys.argv[1], sys.argv[2])
