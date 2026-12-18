/* Le Vitterelle · comportamenti della pagina
   1. Fotografie: mostra la foto se il file c'è, altrimenti lascia la cornice.
   2. Menu della barra (schermi stretti).
   3. Indice: segna la sezione in vista.
   4. Richiesta: compone il messaggio per email e WhatsApp. */

(() => {
  'use strict';

  const radice = document.documentElement;
  const uno = (sel, dove = document) => dove.querySelector(sel);
  const tutti = (sel, dove = document) => [...dove.querySelectorAll(sel)];

  /* ── Testi scritti dallo script, nelle tre lingue del sito ────── */

  const TESTI = {
    it: {
      locale: 'it-IT',
      menu: 'Menu', chiudi: 'Chiudi',
      ingrandisci: 'Ingrandisci',
      massimoStanza: (n) => `al massimo ${n} in questa stanza`,
      massimoCasa: (n) => `al massimo ${n} in tutta la casa`,
      erroreDate: 'Scegliete la data di arrivo e quella di partenza.',
      errorePassata: 'La data di arrivo è già passata.',
      erroreOrdine: 'La partenza deve essere dopo l’arrivo.',
      saluto: 'Buongiorno, vorrei sapere se c’è disponibilità a Le Vitterelle.',
      stanza: 'Stanza', arrivo: 'Arrivo', partenza: 'Partenza', ospiti: 'Ospiti', note: 'Note',
      daScegliere: 'da scegliere',
      notti: (n) => (n === 1 ? 'notte' : 'notti'),
      carrozzina: 'Viaggiamo con una sedia a rotelle.',
      animale: 'Portiamo un animale.',
      grazie: 'Grazie',
      oggetto: 'Richiesta di disponibilità',
      copia: 'Copia il testo', copiato: 'Testo copiato', selezionato: 'Testo selezionato: copiatelo',
    },
    de: {
      locale: 'de-DE',
      menu: 'Menü', chiudi: 'Zu',
      ingrandisci: 'Vergrößern',
      massimoStanza: (n) => `höchstens ${n} in diesem Zimmer`,
      massimoCasa: (n) => `höchstens ${n} im ganzen Haus`,
      erroreDate: 'Bitte wählen Sie An- und Abreisedatum.',
      errorePassata: 'Das Anreisedatum liegt in der Vergangenheit.',
      erroreOrdine: 'Die Abreise muss nach der Anreise liegen.',
      saluto: 'Guten Tag, ich möchte wissen, ob im Le Vitterelle etwas frei ist.',
      stanza: 'Zimmer', arrivo: 'Anreise', partenza: 'Abreise', ospiti: 'Gäste', note: 'Anmerkungen',
      daScegliere: 'noch offen',
      notti: (n) => (n === 1 ? 'Nacht' : 'Nächte'),
      carrozzina: 'Wir reisen mit einem Rollstuhl.',
      animale: 'Wir bringen ein Tier mit.',
      grazie: 'Vielen Dank',
      oggetto: 'Anfrage',
      copia: 'Text kopieren', copiato: 'Text kopiert', selezionato: 'Text markiert: bitte kopieren',
    },
    en: {
      locale: 'en-GB',
      menu: 'Menu', chiudi: 'Close',
      ingrandisci: 'Enlarge',
      massimoStanza: (n) => `up to ${n} in this room`,
      massimoCasa: (n) => `up to ${n} in the whole apartment`,
      erroreDate: 'Please choose your arrival and departure dates.',
      errorePassata: 'The arrival date is in the past.',
      erroreOrdine: 'Departure must be after arrival.',
      saluto: 'Hello, I would like to know whether Le Vitterelle is available.',
      stanza: 'Room', arrivo: 'Arrival', partenza: 'Departure', ospiti: 'Guests', note: 'Notes',
      daScegliere: 'to be chosen',
      notti: (n) => (n === 1 ? 'night' : 'nights'),
      carrozzina: 'We are travelling with a wheelchair.',
      animale: 'We are bringing a pet.',
      grazie: 'Thank you',
      oggetto: 'Availability request',
      copia: 'Copy the text', copiato: 'Text copied', selezionato: 'Text selected: please copy it',
    },
  };
  const T = TESTI[radice.lang] || TESTI.it;

  /* ── 1. Fotografie ───────────────────────────────────────────── */

  tutti('.foto img').forEach((img) => {
    const foto = img.closest('.foto');
    const pronta = () => foto.classList.add('foto--ok');
    if (img.complete) {
      if (img.naturalWidth > 0) pronta();
    } else {
      img.addEventListener('load', pronta, { once: true });
    }
  });

  /* ── Visore: la foto toccata si apre grande ──────────────────── */

  const visore = uno('#visore');
  if (visore && typeof visore.showModal === 'function') {
    const grande = uno('#visore-foto');
    const testo = uno('#visore-testo');
    const apriFoto = (img) => {
      const didascalia = uno('figcaption', img.closest('.foto'));
      grande.src = img.getAttribute('src');
      grande.alt = img.alt;
      testo.textContent = didascalia ? didascalia.textContent : img.alt;
      visore.showModal();
    };
    tutti('.foto:not(.foto--oblo) img').forEach((img) => {
      img.closest('.foto').classList.add('foto--apribile');
      img.tabIndex = 0;
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', `${T.ingrandisci}: ${img.alt}`);
      img.addEventListener('click', () => apriFoto(img));
      img.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); apriFoto(img); }
      });
    });
    /* Un tocco fuori dalla foto chiude. */
    visore.addEventListener('click', (e) => { if (e.target === visore) visore.close(); });
  }

  /* ── Avviso di lingua ─────────────────────────────────────────
     Se il browser preferisce un'altra delle tre lingue del sito, in cima
     compare una riga, scritta in quella lingua, che porta alla versione
     giusta. Nessun passaggio automatico. Dopo una scelta (avviso usato,
     chiuso o cambio lingua dal menu) non ricompare più. */

  const AVVISI = {
    it: { testo: 'Questa pagina è disponibile anche in italiano.', link: 'Vai alla versione italiana', chiudi: 'Chiudi' },
    de: { testo: 'Diese Seite gibt es auch auf Deutsch.', link: 'Zur deutschen Version', chiudi: 'Schließen' },
    en: { testo: 'This page is also available in English.', link: 'Go to the English version', chiudi: 'Close' },
  };
  const CHIAVE_LINGUA = 'vitterelle-lingua-scelta';
  const ricordaScelta = () => { try { window.localStorage.setItem(CHIAVE_LINGUA, '1'); } catch { /* memoria non disponibile */ } };
  const giaScelta = () => { try { return window.localStorage.getItem(CHIAVE_LINGUA) === '1'; } catch { return false; } };

  tutti('.lingue a').forEach((a) => a.addEventListener('click', ricordaScelta));

  const preferita = (navigator.languages || [navigator.language || ''])
    .map((l) => String(l).slice(0, 2).toLowerCase())
    .find((l) => l in AVVISI);
  const versione = preferita && uno(`.lingue a[hreflang="${preferita}"]`);
  const contenuto = uno('#contenuto');

  if (preferita && preferita !== radice.lang && versione && contenuto && !giaScelta()) {
    const t = AVVISI[preferita];
    const avviso = document.createElement('aside');
    avviso.className = 'avviso-lingua';
    avviso.lang = preferita;
    avviso.innerHTML = `
      <div class="dentro">
        <p></p>
        <a class="rimando" hreflang="${preferita}"></a>
        <button type="button" class="avviso-lingua__chiudi">×</button>
      </div>`;
    uno('p', avviso).textContent = t.testo;
    const link = uno('a', avviso);
    link.href = versione.getAttribute('href');
    link.textContent = `${t.link} →`;
    link.addEventListener('click', ricordaScelta);
    const chiudi = uno('button', avviso);
    chiudi.setAttribute('aria-label', t.chiudi);
    chiudi.addEventListener('click', () => { ricordaScelta(); avviso.remove(); });
    contenuto.prepend(avviso);
  }

  /* ── 2. Menu ─────────────────────────────────────────────────── */

  const apri = uno('.fianco__apri');
  const menu = uno('#menu');

  const impostaMenu = (aperto) => {
    radice.classList.toggle('menu-aperto', aperto);
    apri.setAttribute('aria-expanded', String(aperto));
    apri.textContent = aperto ? T.chiudi : T.menu;
  };

  if (apri && menu) {
    apri.addEventListener('click', () => impostaMenu(apri.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', (e) => { if (e.target.closest('a')) impostaMenu(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && apri.getAttribute('aria-expanded') === 'true') {
        impostaMenu(false);
        apri.focus();
      }
    });
  }

  /* ── 3. Indice ───────────────────────────────────────────────── */

  const voci = new Map(tutti('.indice a').map((a) => [a.getAttribute('href').slice(1), a]));

  if ('IntersectionObserver' in window && voci.size) {
    const inVista = new Set();
    const sezioni = tutti('[data-sezione]');
    const osserva = new IntersectionObserver((eventi) => {
      eventi.forEach((e) => (e.isIntersecting ? inVista.add(e.target.id) : inVista.delete(e.target.id)));
      const attiva = sezioni.find((s) => inVista.has(s.id));
      voci.forEach((a, id) => {
        if (attiva && id === attiva.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sezioni.forEach((s) => osserva.observe(s));
  }

  /* ── Barra delle azioni: compare appena si scorre, sparisce sul modulo e sul piede ── */

  if ('IntersectionObserver' in window) {
    const zone = [uno('#richiesta'), uno('.piede')].filter(Boolean);
    const viste = new Set();
    let scorsa = false;
    const aggiornaBarra = () => radice.classList.toggle('barra-visibile', scorsa && viste.size === 0);
    const guarda = new IntersectionObserver((eventi) => {
      eventi.forEach((e) => (e.isIntersecting ? viste.add(e.target) : viste.delete(e.target)));
      aggiornaBarra();
    });
    zone.forEach((z) => guarda.observe(z));
    /* "Ha cominciato a scorrere": oltre un decimo dello schermo (almeno 60 px). */
    let inAttesa = false;
    const controllaScorrimento = () => {
      inAttesa = false;
      const ora = window.scrollY > Math.max(60, window.innerHeight * 0.1);
      if (ora !== scorsa) { scorsa = ora; aggiornaBarra(); }
    };
    window.addEventListener('scroll', () => {
      if (!inAttesa) { inAttesa = true; window.requestAnimationFrame(controllaScorrimento); }
    }, { passive: true });
    controllaScorrimento();
  } else {
    radice.classList.add('barra-visibile');
  }

  /* ── 4. Richiesta ────────────────────────────────────────────── */

  const modulo = uno('#modulo');
  if (!modulo) return;

  const EMAIL = 'levitterelle@gmail.com';
  const WHATSAPP = '393381505566';

  const campo = {
    arrivo: uno('#arrivo'),
    partenza: uno('#partenza'),
    nome: uno('#nome'),
    note: uno('#note'),
    carrozzina: uno('#carrozzina'),
    animale: uno('#animale'),
    ospiti: uno('#ospiti'),
    meno: uno('#ospiti-meno'),
    piu: uno('#ospiti-piu'),
    notaOspiti: uno('#ospiti-nota'),
  };
  const anteprima = uno('#anteprima');
  const avviso = uno('#avviso');
  const inviaEmail = uno('#invia-email');
  const inviaWhatsapp = uno('#invia-whatsapp');
  const copia = uno('#copia');

  let ospiti = 2;

  const GIORNO = 24 * 60 * 60 * 1000;
  const inData = (valore) => {
    if (!valore) return null;
    const [a, m, g] = valore.split('-').map(Number);
    return new Date(a, m - 1, g);
  };
  const inValore = (data) => {
    const due = (n) => String(n).padStart(2, '0');
    return `${data.getFullYear()}-${due(data.getMonth() + 1)}-${due(data.getDate())}`;
  };
  const piuGiorni = (data, n) => new Date(data.getFullYear(), data.getMonth(), data.getDate() + n);
  const inParole = new Intl.DateTimeFormat(T.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const stanzaScelta = () => uno('input[name="stanza"]:checked', modulo);

  /* Date di partenza: il prossimo venerdì, per due notti. */
  const oggi = new Date();
  const adesso = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate());
  const alVenerdi = ((5 - adesso.getDay() + 7) % 7) || 7;
  const primoArrivo = piuGiorni(adesso, alVenerdi);
  campo.arrivo.min = inValore(adesso);
  campo.arrivo.value = inValore(primoArrivo);
  campo.partenza.value = inValore(piuGiorni(primoArrivo, 2));

  const aggiorna = () => {
    const stanza = stanzaScelta();
    const massimo = Number(stanza.dataset.max);
    ospiti = Math.min(Math.max(ospiti, 1), massimo);
    campo.ospiti.textContent = String(ospiti);
    campo.meno.disabled = ospiti <= 1;
    campo.piu.disabled = ospiti >= massimo;
    campo.notaOspiti.textContent = stanza.value === 'appartamento'
      ? T.massimoCasa(massimo)
      : T.massimoStanza(massimo);

    const arrivo = inData(campo.arrivo.value);
    const partenza = inData(campo.partenza.value);
    if (arrivo) campo.partenza.min = inValore(piuGiorni(arrivo, 1));

    let errore = '';
    if (!arrivo || !partenza) errore = T.erroreDate;
    else if (arrivo < adesso) errore = T.errorePassata;
    else if (partenza <= arrivo) errore = T.erroreOrdine;

    campo.arrivo.setAttribute('aria-invalid', String(Boolean(errore) && (!arrivo || arrivo < adesso)));
    campo.partenza.setAttribute('aria-invalid', String(Boolean(errore) && (!partenza || (arrivo && partenza <= arrivo))));

    const notti = arrivo && partenza ? Math.round((partenza - arrivo) / GIORNO) : 0;
    const nome = campo.nome.value.trim();
    const note = campo.note.value.trim();

    const righe = [
      T.saluto,
      '',
      `${T.stanza}: ${stanza.dataset.nome}`,
      `${T.arrivo}: ${arrivo ? inParole.format(arrivo) : T.daScegliere}`,
      `${T.partenza}: ${partenza ? inParole.format(partenza) : T.daScegliere}${notti > 0 ? ` (${notti}\u00a0${T.notti(notti)})` : ''}`,
      `${T.ospiti}: ${ospiti}`,
    ];
    if (campo.carrozzina.checked) righe.push(T.carrozzina);
    if (campo.animale.checked) righe.push(T.animale);
    if (note) righe.push(`${T.note}: ${note}`);
    righe.push('', nome ? `${T.grazie}, ${nome}` : T.grazie);
    const testo = righe.join('\n');

    anteprima.textContent = testo;
    avviso.textContent = errore;
    avviso.hidden = !errore;

    const oggetto = `${T.oggetto}${arrivo && !errore ? `, ${new Intl.DateTimeFormat(T.locale, { day: 'numeric', month: 'long' }).format(arrivo)}` : ''}`;
    inviaEmail.href = `mailto:${EMAIL}?subject=${encodeURIComponent(oggetto)}&body=${encodeURIComponent(testo.replace(/\n/g, '\r\n'))}`;
    inviaWhatsapp.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(testo)}`;
    [inviaEmail, inviaWhatsapp].forEach((a) => {
      if (errore) a.setAttribute('aria-disabled', 'true');
      else a.removeAttribute('aria-disabled');
    });
  };

  modulo.addEventListener('input', aggiorna);
  modulo.addEventListener('change', (e) => {
    /* Se l'arrivo supera la partenza, sposta la partenza al giorno dopo. */
    if (e.target === campo.arrivo) {
      const arrivo = inData(campo.arrivo.value);
      const partenza = inData(campo.partenza.value);
      if (arrivo && (!partenza || partenza <= arrivo)) campo.partenza.value = inValore(piuGiorni(arrivo, 1));
    }
    aggiorna();
  });
  modulo.addEventListener('submit', (e) => e.preventDefault());

  campo.meno.addEventListener('click', () => { ospiti -= 1; aggiorna(); });
  campo.piu.addEventListener('click', () => { ospiti += 1; aggiorna(); });

  [inviaEmail, inviaWhatsapp].forEach((a) => a.addEventListener('click', (e) => {
    if (a.getAttribute('aria-disabled') === 'true') e.preventDefault();
  }));

  copia.addEventListener('click', async () => {
    const etichetta = T.copia;
    try {
      await navigator.clipboard.writeText(anteprima.textContent);
      copia.textContent = T.copiato;
    } catch {
      const selezione = window.getSelection();
      const intervallo = document.createRange();
      intervallo.selectNodeContents(anteprima);
      selezione.removeAllRanges();
      selezione.addRange(intervallo);
      copia.textContent = T.selezionato;
    }
    window.setTimeout(() => { copia.textContent = etichetta; }, 2400);
  });

  /* "Chiedi per questa stanza": seleziona la stanza nel modulo. */
  tutti('[data-scegli]').forEach((a) => a.addEventListener('click', () => {
    const scelta = uno(`input[name="stanza"][value="${a.dataset.scegli}"]`, modulo);
    if (scelta) { scelta.checked = true; aggiorna(); }
  }));

  aggiorna();
})();
