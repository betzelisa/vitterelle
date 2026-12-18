# Le Vitterelle · sito

Sito a pagina singola del bed & breakfast Le Vitterelle (Ciano di Zocca, Modena).
HTML, CSS e JavaScript senza dipendenze né passaggi di build: si apre `index.html`.

## Struttura

    index.html          la pagina in italiano: testi e struttura (l'unica da modificare a mano)
    de/, en/            le pagine in tedesco e in inglese, generate da strumenti/traduci.py
    css/stile.css       stile; in testa al file ci sono i colori e le misure
    js/sito.js          foto, menu, indice, modulo di richiesta
    assets/logo/        timbro e simbolo (file originali del brand, non ridisegnati)
    assets/icone/       favicon e icone
    assets/font/        Bellota Text (licenza OFL), servito dal sito stesso
    assets/foto/        le fotografie pronte; in originali/ quelle di partenza
    strumenti/          prepara-foto.py: ritaglia e uniforma le fotografie
                        ritaglia-schermate.py: toglie bordi e scritte da una schermata
                        traduci.py e traduzioni.py: generano le pagine in tedesco e inglese
                        imposta-dominio.py: scrive nel sito l'indirizzo definitivo
                        pubblica.sh: prepara la cartella da mettere online
    404.html            pagina per gli indirizzi che non esistono
    wrangler.jsonc, _headers   configurazione di Cloudflare
    robots.txt          indicazioni per i motori di ricerca

## Scelte di progetto

- **Segno**: la velatura fuori registro del logo (tinta chiara appena sfalsata sotto
  la linea marrone) torna su foto, pulsanti, icone, riquadri e campi del modulo.
- **Forme**: tondo ciò che si tocca (pulsanti, scelte, contatore), squadrato ciò che
  si guarda (foto, riquadri). La foto d'apertura è tonda come il timbro.
- **Palette**: fondo avorio, con gli altri colori a piccoli tocchi fin dalla prima
  schermata: striscia grigio perla, filo miele sotto il titolo, tinte lino, perla e
  miele sotto la foto e i numeri.
- **Fotografie**: tutte con la stessa correzione leggera; toccandole si aprono grandi.
- **Telefono**: barra delle azioni in basso (richiesta e chiamata), stanze da sfogliare
  di lato, aree da toccare di almeno 44 px.
- **Accessibilità**: è il punto su cui la casa si distingue. È tra i numeri in apertura,
  ha una sezione sua dopo "La casa", una riga in ogni scheda delle stanze e una scelta
  nel modulo di richiesta. Nei testi si dice "accessibile" del luogo e "in sedia a
  rotelle" della persona.
- **Movimento**: nessuna animazione di scorrimento. L'unico movimento è la tinta che
  va a registro al passaggio del puntatore.
- **Brand**: palette Lino, Bellota Text, timbro mai sotto i 160 px, simbolo mai sotto i 48.

## Pubblicazione (Cloudflare)

Il sito si pubblica da questo repository. A ogni modifica caricata, Cloudflare lancia

    bash strumenti/pubblica.sh

che prepara la cartella `_site` con i soli file da mettere online (restano fuori gli
originali delle foto, gli strumenti e queste note), e poi la pubblica.

- `wrangler.jsonc`: dice a Cloudflare di pubblicare `_site` e di usare `404.html`
  per gli indirizzi che non esistono.
- `_headers`: tempi di conservazione nel browser per caratteri e immagini.
- Se si usa Cloudflare Pages al posto di Workers: comando di build
  `bash strumenti/pubblica.sh`, cartella di output `_site`.

## Lingue

Il sito è in italiano, tedesco e inglese. Si modifica solo `index.html`; poi:

    python3 strumenti/traduci.py

riscrive `de/index.html` e `en/index.html` con le traduzioni di `strumenti/traduzioni.py`
(una riga per testo: italiano, tedesco, inglese). Se un testo italiano cambia o è nuovo e
manca la traduzione, lo script si ferma e dice quale. I testi scritti dal JavaScript
(messaggio della richiesta, avvisi) sono in cima a `js/sito.js`.

Se il browser del visitatore preferisce un'altra delle tre lingue, in cima alla pagina compare
una riga che porta alla versione giusta. Non c'è passaggio automatico (Google lo sconsiglia);
dopo una scelta la riga non ricompare.

## Motori di ricerca

- Titolo e descrizione della pagina puntano su: bed & breakfast, Zocca, Modena e Bologna,
  accessibile in sedia a rotelle.
- Dati strutturati (schema.org, tipo BedAndBreakfast) con indirizzo, contatti, lingue e servizi.
- Fotografie in WebP con il JPG di riserva, in due misure; la foto d'apertura ha la precedenza.
- `assets/foto/condivisione.jpg` è l'anteprima quando il collegamento viene condiviso.
- `robots.txt` esclude gli originali delle foto e gli strumenti.

**Quando si conosce il dominio**, lanciare una volta:

    python3 strumenti/imposta-dominio.py https://www.esempio.it

Scrive l'indirizzo canonico, i rimandi tra le tre lingue (hreflang), l'immagine delle
condivisioni con l'indirizzo completo, i dati strutturati e `sitemap.xml`.

## Modulo di richiesta

Non c'è un server: il modulo compone un messaggio e lo apre nel programma di posta
o su WhatsApp. Indirizzo e numero sono in cima alla sezione 4 di `js/sito.js`.

## Da verificare prima della pubblicazione

Nel codice sono segnati con `DA VERIFICARE` o `DA COMPLETARE`:

- "vista sul giardino" nella scheda della seconda matrimoniale;
- tutte le risposte delle domande frequenti, in particolare gli orari di arrivo e partenza;
- le traduzioni in tedesco e in inglese, da far rileggere a un madrelingua;
- chi accoglie gli ospiti;
- come sono divisi i due bagni tra le stanze;
- che il numero di telefono risponda su WhatsApp;
- dettagli di accessibilità (misure delle porte, dotazioni dei bagni), se si vogliono indicare;
- CIN nel piede della pagina.
