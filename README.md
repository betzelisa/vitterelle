# Le Vitterelle · sito

Sito a pagina singola del bed & breakfast Le Vitterelle (Ciano di Zocca, Modena).
HTML, CSS e JavaScript senza dipendenze né passaggi di build: si apre `index.html`.

## Struttura

    index.html          testi e struttura della pagina
    css/stile.css       stile; in testa al file ci sono i colori e le misure
    js/sito.js          foto, menu, indice, modulo di richiesta
    assets/logo/        timbro e simbolo (file originali del brand, non ridisegnati)
    assets/icone/       favicon e icone
    assets/font/        Bellota Text (licenza OFL), servito dal sito stesso
    assets/foto/        le fotografie: vedi LEGGIMI.txt nella cartella

## Scelte di progetto

- **Segno**: la velatura fuori registro del logo (tinta chiara appena sfalsata sotto
  la linea marrone) torna su foto, pulsanti, icone, riquadri e campi del modulo.
- **Forme**: tondo ciò che si tocca (pulsanti, scelte, contatore), squadrato ciò che
  si guarda (foto, riquadri). La foto d'apertura è tonda come il timbro.
- **Palette**: nella prima schermata ci sono tutti e cinque i colori: striscia grigio
  perla, campo lino, tinta miele, pulsante marrone, avorio di barra e fianco.
- **Telefono**: barra delle azioni in basso (richiesta e chiamata), stanze da sfogliare
  di lato, aree da toccare di almeno 44 px.
- **Movimento**: nessuna animazione di scorrimento. L'unico movimento è la tinta che
  va a registro al passaggio del puntatore.
- **Brand**: palette Lino, Bellota Text, timbro mai sotto i 160 px, simbolo mai sotto i 48.

## Modulo di richiesta

Non c'è un server: il modulo compone un messaggio e lo apre nel programma di posta
o su WhatsApp. Indirizzo e numero sono in cima alla sezione 4 di `js/sito.js`.

## Da verificare prima della pubblicazione

Nel codice sono segnati con `DA VERIFICARE` o `DA COMPLETARE`:

- nomi, letti e dotazioni delle tre stanze;
- capienza dell'appartamento intero (5 ospiti);
- chi accoglie gli ospiti e le lingue parlate;
- distanze dei luoghi nei dintorni;
- che il numero di telefono risponda su WhatsApp;
- collegamento ad Airbnb;
- CIN nel piede della pagina.
