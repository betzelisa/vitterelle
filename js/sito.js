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
      img.setAttribute('aria-label', `Ingrandisci: ${img.alt}`);
      img.addEventListener('click', () => apriFoto(img));
      img.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); apriFoto(img); }
      });
    });
    /* Un tocco fuori dalla foto chiude. */
    visore.addEventListener('click', (e) => { if (e.target === visore) visore.close(); });
  }

  /* ── 2. Menu ─────────────────────────────────────────────────── */

  const apri = uno('.fianco__apri');
  const menu = uno('#menu');

  const impostaMenu = (aperto) => {
    radice.classList.toggle('menu-aperto', aperto);
    apri.setAttribute('aria-expanded', String(aperto));
    apri.textContent = aperto ? 'Chiudi' : 'Menu';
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

  /* ── Barra delle azioni: visibile solo quando non c'è già un modo di chiedere ── */

  if ('IntersectionObserver' in window) {
    const zone = [uno('.apertura .azioni'), uno('#richiesta'), uno('.piede')].filter(Boolean);
    const viste = new Set();
    const guarda = new IntersectionObserver((eventi) => {
      eventi.forEach((e) => (e.isIntersecting ? viste.add(e.target) : viste.delete(e.target)));
      radice.classList.toggle('barra-visibile', viste.size === 0);
    });
    zone.forEach((z) => guarda.observe(z));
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
  const inParole = new Intl.DateTimeFormat('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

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
      ? `al massimo ${massimo} in tutta la casa`
      : `al massimo ${massimo} in questa stanza`;

    const arrivo = inData(campo.arrivo.value);
    const partenza = inData(campo.partenza.value);
    if (arrivo) campo.partenza.min = inValore(piuGiorni(arrivo, 1));

    let errore = '';
    if (!arrivo || !partenza) errore = 'Scegliete la data di arrivo e quella di partenza.';
    else if (arrivo < adesso) errore = 'La data di arrivo è già passata.';
    else if (partenza <= arrivo) errore = 'La partenza deve essere dopo l’arrivo.';

    campo.arrivo.setAttribute('aria-invalid', String(Boolean(errore) && (!arrivo || arrivo < adesso)));
    campo.partenza.setAttribute('aria-invalid', String(Boolean(errore) && (!partenza || (arrivo && partenza <= arrivo))));

    const notti = arrivo && partenza ? Math.round((partenza - arrivo) / GIORNO) : 0;
    const nome = campo.nome.value.trim();
    const note = campo.note.value.trim();

    const righe = [
      'Buongiorno, vorrei sapere se c’è disponibilità a Le Vitterelle.',
      '',
      `Stanza: ${stanza.dataset.nome}`,
      `Arrivo: ${arrivo ? inParole.format(arrivo) : 'da scegliere'}`,
      `Partenza: ${partenza ? inParole.format(partenza) : 'da scegliere'}${notti > 0 ? ` (${notti}\u00a0${notti === 1 ? 'notte' : 'notti'})` : ''}`,
      `Ospiti: ${ospiti}`,
    ];
    if (campo.carrozzina.checked) righe.push('Viaggiamo con una sedia a rotelle.');
    if (campo.animale.checked) righe.push('Portiamo un animale.');
    if (note) righe.push(`Note: ${note}`);
    righe.push('', nome ? `Grazie, ${nome}` : 'Grazie');
    const testo = righe.join('\n');

    anteprima.textContent = testo;
    avviso.textContent = errore;
    avviso.hidden = !errore;

    const oggetto = `Richiesta di disponibilità${arrivo && !errore ? `, ${new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long' }).format(arrivo)}` : ''}`;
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
    const etichetta = 'Copia il testo';
    try {
      await navigator.clipboard.writeText(anteprima.textContent);
      copia.textContent = 'Testo copiato';
    } catch {
      const selezione = window.getSelection();
      const intervallo = document.createRange();
      intervallo.selectNodeContents(anteprima);
      selezione.removeAllRanges();
      selezione.addRange(intervallo);
      copia.textContent = 'Testo selezionato: copiatelo';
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
