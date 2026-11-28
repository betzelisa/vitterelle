#!/usr/bin/env python3
"""Genera le pagine in tedesco e in inglese a partire da index.html.

Uso:  python3 strumenti/traduci.py

index.html (italiano) è l'unica pagina che si modifica a mano. Dopo ogni
modifica si rilancia questo script, che riscrive de/index.html e en/index.html
usando le terne di strumenti/traduzioni.py.

Lo script si ferma se:
- una traduzione non trova più il suo testo italiano (va tolta o corretta);
- nella pagina è rimasto un testo italiano senza traduzione (va aggiunta).
Così le tre lingue non possono andare fuori sincrono senza accorgersene.
"""
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from traduzioni import TESTI, UGUALI  # noqa: E402

RADICE = Path(__file__).resolve().parent.parent
LINGUE = {"de": (1, "de_DE"), "en": (2, "en_GB")}
ATTRIBUTI = "alt|aria-label|placeholder|content|data-nome"


def testi_visibili(pagina):
    """Tutti i testi e i valori degli attributi che un visitatore legge o ascolta."""
    t = re.sub(r"<script\b.*?</script>", "", pagina, flags=re.S)
    t = re.sub(r'<svg class="matrice".*?</svg>', "", t, flags=re.S)
    t = re.sub(r"<!--.*?-->", "", t, flags=re.S)
    trovati = set()
    for m in re.finditer(rf'>([^<>]+)<|\b(?:{ATTRIBUTI})="([^"]*)"', t):
        v = (m.group(1) or m.group(2) or "").strip()
        if re.search(r"[A-Za-zÀ-ÿ]{2}", v):
            trovati.add(v)
    return trovati


def traduci(sorgente, lingua):
    indice, locale = LINGUE[lingua]
    s = sorgente
    errori = []

    # Prima i pezzi di codice (più lunghi per primi), poi i testi interi.
    pezzi = [t for t in TESTI if "<" in t[0] or t[0].startswith('"')]
    interi = [t for t in TESTI if t not in pezzi]
    for terna in sorted(pezzi, key=lambda t: -len(t[0])):
        it, nuovo = terna[0], terna[indice]
        if it not in sorgente:
            errori.append(f"traduzione senza testo in index.html: {it[:70]}")
        s = s.replace(it, nuovo)
    for terna in interi:
        it, nuovo = terna[0], terna[indice]
        chiave = re.escape(it)
        s, n1 = re.subn(rf"(>\s*){chiave}(\s*<)", lambda m: m.group(1) + nuovo + m.group(2), s)
        s, n2 = re.subn(rf'(\b(?:{ATTRIBUTI})="){chiave}(")', lambda m: m.group(1) + nuovo + m.group(2), s)
        if n1 + n2 == 0 and it not in sorgente:
            errori.append(f"traduzione senza testo in index.html: {it[:70]}")

    # Rimasto qualcosa in italiano?
    tradotte_uguali = {t[indice] for t in TESTI if t[indice] == t[0]}
    for v in sorted(testi_visibili(s) & testi_visibili(sorgente)):
        if v in UGUALI or v in tradotte_uguali or not re.search(r"[a-zà-ÿ]{3}", v):
            continue
        if v in ("width=device-width, initial-scale=1", "website", "summary_large_image"):
            continue
        if v.startswith(("assets/", "../assets/", "https://", "#")):
            continue
        errori.append(f"[{lingua}] manca la traduzione di: {v[:90]}")

    # Lingua della pagina, percorsi, selettore di lingua, indirizzi.
    s = s.replace('<html lang="it">', f'<html lang="{lingua}">', 1)
    s = s.replace('content="it_IT"', f'content="{locale}"', 1)
    s = re.sub(r'(["\s,])(assets|css|js)/', r"\1../\2/", s)
    for codice in ("it", "de", "en"):
        destinazione = "index.html" if codice == lingua else ("../index.html" if codice == "it" else f"../{codice}/index.html")
        corrente = ' aria-current="true"' if codice == lingua else ""
        s = re.sub(
            rf'<a href="[^"]*" lang="{codice}" hreflang="{codice}" aria-label="([^"]*)"(?: aria-current="true")?>',
            lambda m: f'<a href="{destinazione}" lang="{codice}" hreflang="{codice}" aria-label="{m.group(1)}"{corrente}>',
            s,
        )
    s = re.sub(r'(<link rel="canonical" href="[^"]*?)(">)', rf"\1{lingua}/\2", s)
    s = re.sub(r'(<meta property="og:url" content="[^"]*?)(">)', rf"\1{lingua}/\2", s)
    s = s.replace("<head>", "<head>\n<!-- Pagina generata da strumenti/traduci.py: non modificarla a mano. -->", 1)
    return s, errori


def main():
    sorgente = (RADICE / "index.html").read_text(encoding="utf-8")
    tutti_errori, pagine = [], {}
    for lingua in LINGUE:
        pagine[lingua], errori = traduci(sorgente, lingua)
        tutti_errori += errori
    if tutti_errori:
        print("\n".join(dict.fromkeys(tutti_errori)))
        sys.exit(f"\n{len(set(tutti_errori))} problemi: pagine non scritte.")
    for lingua, pagina in pagine.items():
        cartella = RADICE / lingua
        cartella.mkdir(exist_ok=True)
        (cartella / "index.html").write_text(pagina, encoding="utf-8")
        print(f"{lingua}/index.html scritta")


if __name__ == "__main__":
    main()
