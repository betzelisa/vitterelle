#!/usr/bin/env python3
"""Prepara le fotografie del sito a partire dagli originali.

Uso:  python3 strumenti/prepara-foto.py

Per ogni foto: toglie il bordo arrotondato degli screenshot, ritaglia nel
formato giusto, ridimensiona e applica la stessa correzione leggera, così
foto scattate in momenti e con luci diverse stanno bene insieme e accanto
alla palette Lino. Scrive due misure, <nome> e <nome>-800, in JPG e in WebP.
"""
from pathlib import Path

import numpy as np
from PIL import Image

RADICE = Path(__file__).resolve().parent.parent
ORIGINALI = RADICE / "assets" / "foto" / "originali"
USCITA = RADICE / "assets" / "foto"

# nome finale: (originale, formato larghezza/altezza, centro x, centro y, lato lungo in px[, ingrandimento])
FOTO = {
    "villa": ("IMG_0282.jpg", 1 / 1, 0.27, 0.44, 1200, 1.22),
    "colline": ("IMG_0282.jpg", 16 / 9, 0.50, 0.50, 1600),
    "rampa": ("IMG_0281.jpg", 4 / 3, 0.42, 0.50, 1400),
    "salone": ("IMG_0286.jpg", 3 / 2, 0.50, 0.55, 1400),
    "salotto": ("IMG_0285.jpg", 4 / 3, 0.50, 0.50, 1400),
    "cucina": ("IMG_0287.jpg", 4 / 5, 0.43, 0.50, 1300),
    "giardino": ("IMG_0284.jpg", 4 / 3, 0.50, 0.50, 1400),
    "stanza-terrazzo": ("IMG_0288.jpg", 4 / 3, 0.50, 0.50, 1400),
    "stanza-due-letti": ("IMG_0277.jpg", 4 / 3, 0.50, 0.50, 1400),
    "stanza-matrimoniale": ("IMG_0267.jpg", 4 / 3, 0.50, 0.50, 1400),
    "colazione": ("IMG_0273.jpg", 4 / 3, 0.50, 0.50, 1400),
    "facciata": ("IMG_0280.jpg", 4 / 3, 0.50, 0.45, 1400),
    "villa-giardino": ("IMG_0283.jpg", 4 / 3, 0.50, 0.50, 1400),
    "gazebo": ("IMG_0278.jpg", 4 / 3, 0.50, 0.50, 1400),
    "portico": ("IMG_0279.jpg", 4 / 3, 0.52, 0.50, 1400),
    "bagno": ("IMG_0269.jpg", 4 / 3, 0.50, 0.50, 1400),
    # anteprima del sito quando il collegamento viene condiviso (1200 x 630)
    "condivisione": ("IMG_0282.jpg", 1200 / 630, 0.50, 0.50, 1200),
}

BORDO = 0.03                      # quota tolta su ogni lato (angoli arrotondati)
PESI = np.array([0.2126, 0.7152, 0.0722])

# Correzione comune
LUCE = 0.58                       # luminosità media a cui avvicinarsi
SATURAZIONE = 0.22                # saturazione media oltre la quale si attenua
BILANCIO = np.array([1.035, 1.0, 0.955])   # dominante calda, appena accennata
OMBRE = np.array([74, 56, 43]) / 255 * 0.20     # i neri vanno verso il marrone
LUCI = np.array([251, 248, 242]) / 255          # i bianchi verso l'avorio


def ritaglia(im, formato, cx, cy, ingrandimento=1.0):
    l, a = im.size
    im = im.crop((round(l * BORDO), round(a * BORDO), round(l * (1 - BORDO)), round(a * (1 - BORDO))))
    l, a = im.size
    if l / a > formato:
        nl, na = round(a * formato), a
    else:
        nl, na = l, round(l / formato)
    nl, na = round(nl / ingrandimento), round(na / ingrandimento)
    x = min(max(round(cx * l - nl / 2), 0), l - nl)
    y = min(max(round(cy * a - na / 2), 0), a - na)
    return im.crop((x, y, x + nl, y + na))


def correggi(im):
    p = np.asarray(im).astype(np.float64) / 255

    # 1. Bilancio del bianco: un terzo di strada verso una dominante comune.
    media = p.mean((0, 1))
    p = np.clip(p * ((BILANCIO * media.mean()) / media) ** 0.35, 0, 1)

    # 2. Luce: le foto scure si aprono, le chiare restano quasi come sono.
    lum = (p * PESI).sum(-1).mean()
    gamma = float(np.clip(np.log(LUCE) / np.log(lum), 0.80, 1.08))
    p = p ** (1 + (gamma - 1) * 0.7)

    # 3. Saturazione: si attenuano solo le foto più cariche.
    lum = (p * PESI).sum(-1, keepdims=True)
    mx, mn = p.max(-1), p.min(-1)
    sat = float(np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0).mean())
    fattore = float(np.clip((SATURAZIONE / sat) ** 0.55, 0.70, 1.0))
    p = lum + (p - lum) * fattore

    # 4. Contrasto morbido: neri verso il marrone, bianchi verso l'avorio.
    p = OMBRE + np.clip(p, 0, 1) * (LUCI - OMBRE)

    return Image.fromarray((np.clip(p, 0, 1) * 255 + 0.5).astype(np.uint8)), gamma, fattore


def main():
    for nome, (origine, formato, cx, cy, lato, *resto) in FOTO.items():
        im = ritaglia(Image.open(ORIGINALI / origine).convert("RGB"), formato, cx, cy, *resto)
        l, a = im.size
        scala = min(1.0, lato / max(l, a))
        im = im.resize((round(l * scala), round(a * scala)), Image.LANCZOS)
        im, gamma, fattore = correggi(im)
        im.save(USCITA / f"{nome}.jpg", quality=82, optimize=True, progressive=True)
        piccola = im.resize((800, round(800 * im.height / im.width)), Image.LANCZOS) if im.width > 800 else im
        piccola.save(USCITA / f"{nome}-800.jpg", quality=80, optimize=True, progressive=True)
        # WebP: stessa foto, più leggera; i browser che non lo leggono usano il JPG.
        im.save(USCITA / f"{nome}.webp", quality=80, method=6)
        piccola.save(USCITA / f"{nome}-800.webp", quality=78, method=6)
        peso = (USCITA / f"{nome}.jpg").stat().st_size // 1024
        print(f"{nome:24} {im.width}x{im.height}  {peso:4} KB  luce x{gamma:.2f}  saturazione x{fattore:.2f}")


if __name__ == "__main__":
    main()
