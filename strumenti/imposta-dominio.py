#!/usr/bin/env python3
"""Scrive nel sito l'indirizzo definitivo: serve ai motori di ricerca.

Uso:  python3 strumenti/imposta-dominio.py https://www.esempio.it

Da lanciare una volta, quando si conosce il dominio (e di nuovo se cambia).
Aggiorna in index.html l'indirizzo canonico, i rimandi tra le lingue,
l'immagine delle condivisioni e i dati strutturati; rigenera le pagine in
tedesco e in inglese; scrive sitemap.xml e aggiunge la sitemap a robots.txt.
"""
import re
import subprocess
import sys
from datetime import date
from pathlib import Path

RADICE = Path(__file__).resolve().parent.parent


def main():
    if len(sys.argv) != 2 or not re.fullmatch(r"https://[\w.-]+(/[\w./-]*)?", sys.argv[1]):
        sys.exit("Uso: python3 strumenti/imposta-dominio.py https://www.esempio.it")
    base = sys.argv[1].rstrip("/") + "/"
    immagine = base + "assets/foto/condivisione.jpg"

    pagina = RADICE / "index.html"
    s = pagina.read_text(encoding="utf-8")

    blocco = (
        "<!-- dominio:inizio (righe scritte da strumenti/imposta-dominio.py) -->\n"
        f'<link rel="canonical" href="{base}">\n'
        f'<meta property="og:url" content="{base}">\n'
        f'<link rel="alternate" hreflang="it" href="{base}">\n'
        f'<link rel="alternate" hreflang="de" href="{base}de/">\n'
        f'<link rel="alternate" hreflang="en" href="{base}en/">\n'
        f'<link rel="alternate" hreflang="x-default" href="{base}">\n'
        "<!-- dominio:fine -->"
    )
    s, n = re.subn(r"<!-- dominio:inizio.*?<!-- dominio:fine -->", lambda m: blocco, s, flags=re.S)
    if n != 1:
        sys.exit("Non trovo il blocco 'dominio' in index.html.")
    s = re.sub(r'(<meta property="og:image" content=")[^"]*(")', lambda m: m.group(1) + immagine + m.group(2), s)

    # Dati strutturati: indirizzo e immagine, subito dopo il nome.
    s = re.sub(r'\n  "(?:@id|url|image)": "[^"]*",', "", s)
    s = s.replace(
        '  "name": "Le Vitterelle",\n',
        f'  "name": "Le Vitterelle",\n  "@id": "{base}#bnb",\n  "url": "{base}",\n  "image": "{immagine}",\n',
        1,
    )
    pagina.write_text(s, encoding="utf-8")
    subprocess.run([sys.executable, str(RADICE / "strumenti" / "traduci.py")], check=True)

    (RADICE / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{base}{l}</loc><lastmod>{date.today().isoformat()}</lastmod></url>\n" for l in ("", "de/", "en/"))
        +
        "</urlset>\n",
        encoding="utf-8",
    )

    robots = RADICE / "robots.txt"
    righe = [r for r in robots.read_text(encoding="utf-8").splitlines() if not r.startswith("Sitemap:")]
    while righe and not righe[-1].strip():
        righe.pop()
    robots.write_text("\n".join(righe) + f"\n\nSitemap: {base}sitemap.xml\n", encoding="utf-8")

    print(f"Fatto: {base}")


if __name__ == "__main__":
    main()
