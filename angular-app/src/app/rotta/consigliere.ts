/**
 * Cosa dice l'assistente. Una sola indicazione alla volta, ricavata da ciò che la famiglia ha già fatto:
 * quando la cosa è fatta, l'indicazione cambia da sola. Regola: se c'è da scegliere sulla pagina si indica
 * il punto (`bersaglio`); se c'è solo da proseguire, il pulsante è nel fumetto.
 */
export interface StatoAssistente {
  fase: string;
  /** Indicazioni già lette in questa schermata («Avanti» nel fumetto). */
  letti: number;
  aBordo: boolean;
  settimanaInCorso: boolean;
  /** Primo ragazzo senza classe, se manca. */
  senzaClasse: string;
  /** Il ragazzo senza classe è già selezionato: si vede il menu. */
  classeInVista: boolean;
  aree: number;
  domandeAdulti: boolean;
  consiglio: boolean;
  missioni: number;
  senzaIncarico: number;
  attesa: boolean;
  errore: boolean;
  settimanaFinita: boolean;
  scadenza: string;
  pagineLette: boolean;
  foglioVuoto: boolean;
  regalo: boolean;
  livello: boolean;
  /** Le abitudini sono in cima, prima delle domande per gli adulti. */
  abitudiniPrima: boolean;
  /** Missioni che consigliamo dopo il questionario iniziale. */
  consigli: number;
  /** Almeno una missione della settimana non è riuscita. */
  daRipassare: boolean;
}
export type AzioneAssistente = 'avanti' | 'scansiona' | 'salpa' | 'missioni' | 'abitudini' | 'foglio' | 'conferma' | 'nuove' | 'consiglio' | 'accetta' | 'aree';
export interface Indicazione {
  testo: string;
  /** Selettore del punto da toccare. */
  bersaglio?: string;
  /** Frase completa da dire a voce, quando quella scritta contiene nomi, date o sigle; '' = niente. */
  voce?: string;
  azioni?: { testo: string; fai: AzioneAssistente }[];
}

/** Testo per la voce: senza frecce e virgolette, con i pulsanti del fumetto per chi non legge ancora. */
export function daLeggere(d: Indicazione): string {
  if (d.voce !== undefined) return d.voce;
  const pulsanti = (d.azioni ?? []).map(a => a.testo.replace(/!$/,'')).join(', oppure ');
  return (d.testo+(pulsanti ? ` Toccate: ${pulsanti}.` : '')).replace(/[«»→]/g,'').replace(/\s+([.,!?])/g,'$1').replace(/\s+/g,' ').trim();
}

/** File audio di una frase: il nome dipende dal testo, così una frase cambiata non usa mai l'audio vecchio. */
export function fileVoce(animale: string, frase: string): string {
  let h = 0x811c9dc5;
  for (const c of new TextEncoder().encode(frase)) h = Math.imul(h ^ c,0x01000193) >>> 0;
  return `voce/${animale}/${h.toString(36).padStart(7,'0')}.mp3`;
}

export function indicazione(s: StatoAssistente): Indicazione | null {
  const avanti = (testo: string) => ({testo,fai:'avanti' as const});
  switch (s.fase) {
    case 'equipaggio':
      if (!s.aBordo && !s.settimanaInCorso && !s.letti) {
        return {testo:'Ciao! Vi guido un passo alla volta. Avete già un foglio compilato?',
          voce:'Ciao! Vi guido un passo alla volta. Avete già un foglio compilato? Se è la prima volta, toccate il pulsante verde. Se avete già il foglio, toccate quello bianco.',
          azioni:[avanti('No, iniziamo'),{testo:'Sì, ce l’ho',fai:'scansiona'}]};
      }
      if (!s.aBordo && s.letti < 2) {
        return {testo:'Chi partecipa? Con «Aggiungi» e «Rimuovi» mettete a bordo la vostra famiglia.',
          bersaglio:'.contenuto > .equipaggio',azioni:[avanti('Ci siamo tutti')]};
      }
      if (s.senzaClasse) {
        return s.classeInVista ? {testo:`Che classe fa ${s.senzaClasse}? Sceglietela qui.`,voce:'Che classe fa? Sceglietela qui.',bersaglio:'#classe'}
          : {testo:`Ora toccate «${s.senzaClasse}»: ci serve la classe.`,voce:'Ora toccate il ragazzo o la ragazza con la cornice arancione: ci serve la classe.',bersaglio:'.equipaggio .senza-classe'};
      }
      return {testo:s.aBordo ? 'Cambiate quello che volete, poi tornate dove eravate.' : 'Siete pronti! Se vi va, cambiate capelli e maglia. Oppure partiamo.',
        azioni:[{testo:s.aBordo ? 'Fatto' : 'Salpiamo →',fai:'salpa'}]};
    case 'sondaggio':
      return s.letti ? {testo:'Grazie! Ora vi dico da dove comincerei io.',azioni:[{testo:'Vedi il consiglio →',fai:'consiglio'}]}
        : {testo:'Cosa c’è già a casa vostra? Toccate solo quello che fate quasi sempre.',bersaglio:'.essenziali',azioni:[avanti('Fatto')]};
    case 'consigliate':
      return s.consigli ? {testo:'Io comincerei da qui. Che ne dite?',
          voce:'Io comincerei da qui. Che ne dite? Se vi piace, toccate il pulsante verde. Se volete scegliere voi, toccate quello bianco.',bersaglio:'.consigliata',
          azioni:[{testo:'Sì, proviamo →',fai:'accetta'},{testo:'Scegliamo noi',fai:'aree'}]}
        : {testo:'Che bravi! Le cose importanti ci sono già tutte. Ora scegliete voi.',azioni:[{testo:'Scegliamo →',fai:'aree'}]};
    case 'scelta':
      return s.aree ? {testo:s.aree < 3 ? 'Ottimo. Vediamo cosa si può fare.' : 'Sono tante! Va bene, ma con una o due è più facile.',
          azioni:[{testo:'Andiamo avanti →',fai:'missioni'}]}
        : {testo:'Cosa vi sta più a cuore? Toccate un’area: per cominciare ne basta una.',bersaglio:'.griglia'};
    case 'abitudini':
      if (s.abitudiniPrima && !s.letti) return {testo:'Toccate solo le cose che fate già. Se non ce ne sono, andate avanti.',bersaglio:'.gruppo',azioni:[avanti('Fatto')]};
      if (s.domandeAdulti && s.letti < (s.abitudiniPrima ? 2 : 1)) {
        return {testo:'Qui servono i grandi. Rispondete con calma, oppure saltate: va bene lo stesso.',bersaglio:'.adulti',azioni:[avanti('Fatto')]};
      }
      return {testo:s.consiglio ? 'Grazie. Prima delle missioni c’è un consiglio per voi.' : 'Perfetto. Ora scegliamo le missioni.',
        azioni:[{testo:s.consiglio ? 'Leggi il consiglio →' : 'Vedi le missioni →',fai:'abitudini'}]};
    case 'missioni':
      if (!s.missioni) return {testo:'Toccate una missione che vi sembra possibile. Per iniziare ne bastano una o due.',bersaglio:'.proposte'};
      return {testo:s.missioni < 3 ? 'Bella scelta! Potete aggiungerne un’altra, oppure fermarvi qui.'
          : s.missioni < 5 ? `${s.missioni} missioni: un bell’impegno. Se siete convinti, andiamo.` : `${s.missioni} missioni sono tante. Con meno è più facile farcela.`,
        voce:s.missioni < 3 ? undefined : `${['Tre','Quattro','Cinque','Sei'][s.missioni-3]} missioni${s.missioni < 5 ? ': un bell’impegno. Se siete convinti, toccate il pulsante verde.' : ' sono tante. Con meno è più facile farcela.'}`,
        azioni:[{testo:'Prepariamo il foglio →',fai:'foglio'}]};
    case 'proposta':
      if (s.senzaIncarico) return {testo:'Questa missione si fa una volta sola. Chi dice «Lo faccio io»? Toccate il nome.',
        voce:'Questa missione si fa una volta sola. Chi se ne occupa? Toccate il nome.',bersaglio:'.incarico:not(:has([aria-pressed=true]))'};
      return {testo:'Il foglio è pronto! Scegliete «Scarica PDF» e stampatelo. Senza stampante, prendete il Word.',
        voce:'Il foglio è pronto! Per stamparlo, toccate il pulsante verde. Se non avete la stampante, toccate quello bianco.',bersaglio:'.contenuto .affiancati'};
    case 'attiva':
      if (s.attesa) return {testo:'Preparo il foglio, un attimo…',voce:''};
      if (s.errore) return {testo:'Il foglio non si è scaricato. Riprovate da qui.',bersaglio:'.di-nuovo'};
      if (s.settimanaFinita) return {testo:'La settimana è finita! Vediamo come è andata?',azioni:[{testo:'Leggi il foglio →',fai:'scansiona'}]};
      return {testo:`Stampate il foglio e mettetelo sul frigorifero. Ognuno riempie un cerchio al giorno. Ci rivediamo ${s.scadenza}!`,
        voce:'Stampate il foglio e mettetelo sul frigorifero. Ognuno riempie un cerchio al giorno. Ci rivediamo alla fine della settimana!'};
    case 'scansione':
      if (s.attesa) return {testo:'Sto leggendo il foglio, un attimo…',voce:''};
      if (s.errore) return {testo:'Qualcosa non ha funzionato. Leggete il messaggio qui sopra e riproviamo.',bersaglio:'.avviso.errore'};
      if (s.pagineLette) return {testo:'Questa pagina è letta! Ne manca ancora: fotografate la prossima.',bersaglio:'.contenuto .affiancati'};
      return {testo:'Mettete il foglio su un tavolo scuro, con tanta luce. Poi toccate «Scatta una foto».',bersaglio:'.contenuto .affiancati'};
    case 'verifica':
      if (s.foglioVuoto) return {testo:'Non c’è nessun cerchio pieno. È giusto così? Altrimenti toccate i cerchi da riempire.',azioni:[{testo:'Sì, è giusto',fai:'conferma'}]};
      return s.letti ? {testo:'Benissimo, allora vediamo dove è arrivata la barca!',azioni:[{testo:'Conferma →',fai:'conferma'}]}
        : {testo:'Confrontate con il foglio. Se un cerchio è sbagliato, toccatelo.',bersaglio:'.contenuto article',azioni:[avanti('Sono giusti')]};
    case 'bilancio':
      if (s.daRipassare && s.letti === 1) {
        return {testo:'Qualcosa non è riuscito. Rileggete insieme cosa voleva dire la missione.',bersaglio:'.rispiega',azioni:[avanti('Fatto')]};
      }
      return s.letti ? {testo:'Ne avete parlato insieme? Ora scegliete com’è stata la settimana.',bersaglio:'.risposte'}
        : {testo:'Guardate prima dove è arrivata la barca.',bersaglio:'.contenuto > .naviga',azioni:[avanti('Vista!')]};
    case 'esito':
      if (s.regalo) return {testo:'Avete vinto un regalo per la barca. Scegliete quello che vi piace di più!',bersaglio:'.regali'};
      if (s.livello) return {testo:'Che bravi! Un’area può salire di livello e la barca diventa più grande.',bersaglio:'.contenuto .sali'};
      return {testo:'E la prossima settimana? Tenete le stesse missioni o sceglietene altre.',bersaglio:'.prossima'};
    case 'livello':
      return {testo:'Evviva, livello nuovo! Avete vinto una medaglia e un pezzo di barca.',azioni:[{testo:'Continuiamo →',fai:'nuove'}]};
    case 'altro':
      return {testo:'Scrivete qui cosa vi preoccupa, con parole vostre e senza nomi. Poi toccate «Trova le aree».',
        voce:'Scrivete qui cosa vi preoccupa, con parole vostre e senza nomi. Poi toccate il pulsante verde.',bersaglio:'#preoccupazione'};
    case 'trovate':
      return {testo:'Ecco le aree più vicine a quello che avete scritto. Le ho già scelte per voi.',azioni:[{testo:'Vedi le missioni →',fai:'missioni'}]};
    // 'aiuto': qui parla solo la pagina. Un personaggio buffo accanto a un consiglio delicato stonerebbe.
    default:
      return null;
  }
}
