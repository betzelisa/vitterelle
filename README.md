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
    assets/foto/        le fotografie pronte; in originali/ quelle di partenza
    strumenti/          prepara-foto.py: ritaglia e uniforma le fotografie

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

## Modulo di richiesta

Non c'è un server: il modulo compone un messaggio e lo apre nel programma di posta
o su WhatsApp. Indirizzo e numero sono in cima alla sezione 4 di `js/sito.js`.

## Da verificare prima della pubblicazione

Nel codice sono segnati con `DA VERIFICARE` o `DA COMPLETARE`:

- nomi, letti e dotazioni delle tre stanze; manca una foto della stanza con terrazzo;
- capienza dell'appartamento intero (5 ospiti);
- chi accoglie gli ospiti e le lingue parlate;
- distanze dei luoghi nei dintorni;
- che il numero di telefono risponda su WhatsApp;
- collegamento ad Airbnb;
- dettagli di accessibilità (misure delle porte, dotazioni dei bagni), se si vogliono indicare;
- CIN nel piede della pagina.
