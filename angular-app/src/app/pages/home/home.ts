import { ChangeDetectorRef, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DataService, AppData } from '../../services/data.service';
import { RottaCoreService, cercaParoleSegnale } from '../../rotta/core';

import { FoglioSemplice, leggiSemplice, senzaRegistro, maxCasa, ruoliCasa, rigaCasa, etichetteCasa, perPagina, numeroMissioni, codiceSemplice } from '../../rotta/codici';
import { qrMissioni, schemaCasa, geometriaCasa } from '../../rotta/diario-layout';

const classiche = [
  {
    missione: 'A cena ci siamo tutti',
    regola: 'PASTI SENZA SCHERMI',
    piena: 'Prima di sederci a cena, lasciamo tutti i telefoni in un cestino, anche quelli degli adulti. Li riprendiamo dopo aver sparecchiato.',
    breve: 'Per una cena, mettiamo i telefoni di tutti in un cestino per i primi dieci minuti.',
    minima: 'Scegliamo un pasto e lasciamo i telefoni lontani per il tempo di un racconto.',
    piccoli: 'A turno, raccontiamo la cosa più buffa della giornata. Chi inizia domani?',
    grandi: 'Ognuno porta a tavola una domanda che non cominci con «Come è andata a scuola?».'
  },
  {
    missione: 'Buonanotte, schermi',
    regola: 'SPEGNIMENTO SERALE',
    piena: 'Un’ora prima di dormire, spegniamo gli schermi e lasciamo i dispositivi in carica fuori dalle camere.',
    breve: 'Stasera prepariamo una stazione di ricarica fuori dalle camere e portiamoci i telefoni prima di dormire.',
    minima: 'Scegliamo insieme il posto fuori dalla camera dove lasciare il telefono per la notte.',
    piccoli: 'Inventiamo una storia: io inizio con una frase e tu aggiungi la prossima.',
    grandi: 'Scegliamo un libro o due canzoni da ascoltare a luci basse, senza guardare lo schermo.'
  },
  {
    missione: 'Un finale deciso insieme',
    regola: "STOP SE C'È NERVOSISMO",
    piena: 'Prima di giocare decidiamo insieme quando fermarci. Poco prima della fine ci avvisiamo e non iniziamo una nuova partita.',
    breve: 'Proviamo una volta: prima di accendere scegliamo insieme quale sarà l’ultima partita.',
    minima: 'Prima della prossima partita chiediamo: «Dove si può salvare senza perdere i progressi?»',
    piccoli: 'Disegniamo un biglietto «ultima partita» da mostrare con calma, senza urlare.',
    grandi: 'Facciamoci spiegare cosa succede ai compagni di squadra se qualcuno lascia una partita a metà.'
  },
  {
    missione: 'Spazio per concentrarsi',
    regola: 'STUDIO SENZA DISTRAZIONI',
    piena: 'Prima dei compiti scegliamo un intervallo senza notifiche. Teniamo a portata di mano solo ciò che serve per studiare. Anche gli adulti silenziano il telefono.',
    breve: 'Scegliamo un esercizio e teniamo i telefoni lontani fino alla fine. Poi facciamo una pausa.',
    minima: 'Prima di iniziare, spegniamo insieme le notifiche di una sola app.',
    piccoli: 'Disegniamo il cartello «Sto pensando» e mettiamolo sulla scrivania durante il primo esercizio.',
    grandi: 'Ognuno sceglie una distrazione da togliere dalla scrivania. Dopo, confrontiamo cosa ha aiutato.'
  },
  {
    missione: 'Una pausa tutta nostra',
    regola: 'TEMPO PER I PASSATEMPI',
    piena: 'Ritagliamoci un quarto d’ora dopo cena senza schermi. A turno scegliamo cosa fare insieme.',
    breve: 'Scegliamo una sera per una passeggiata o un gioco da tavolo. Telefoni in tasca e silenziosi.',
    minima: 'Facciamo insieme una cosa di cinque minuti, lasciando i telefoni in un’altra stanza.',
    piccoli: 'Facciamo una caccia ai colori: troviamo tre oggetti blu e inventiamo una storia che li unisca.',
    grandi: 'Scegliamo un posto del quartiere che vorremmo far vedere a un amico e andiamoci insieme.'
  },
  {
    missione: 'Prima ascolto, poi ti racconto',
    regola: 'DIALOGO APERTO',
    piena: 'A turno raccontiamo qualcosa che abbiamo visto online. Ascoltiamo senza interrompere e chiediamo prima di dare consigli. Si può anche passare.',
    breve: 'Iniziamo noi adulti raccontando una cosa che ci ha sorpreso online. Lasciamo ai ragazzi la scelta di rispondere.',
    minima: 'Diciamo semplicemente: «Se online qualcosa ti mette a disagio puoi parlarne con me. Ti ascolto».',
    piccoli: 'Inventiamo un personaggio che ha visto qualcosa di strano in un video. A chi potrebbe chiedere aiuto?',
    grandi: 'Chiediamo: «Cosa vorresti che capissi meglio del tempo che passi online?» Poi lasciamo spazio alla risposta.'
  }
];

// Registro append-only: l'ordine è quello degli identificativi sulla carta, non quello del foglio Google.
// Regola, titolo familiare, attività nel database, testo di riserva, variante minima.
const estensioni = [
  ["ZONE OFF-LIMITS", "Una zona senza schermi", "Mappa degli spazi digitali", "Creare insieme una mappa della casa indicando dove i dispositivi possono e non possono essere utilizzati.", "Scegliamo un angolo di casa dove il telefono non entra."],
  ["LIMITI ORARI CONCORDATI", "Un orario deciso insieme", "Calendario digitale", "Definire insieme gli orari consentiti per l'uso dei dispositivi durante la settimana.", "Decidiamo insieme a che ora spegnere oggi."],
  ["ESEMPIO GENITORIALE", "Cominciamo noi adulti", "Digital detox familiare", "Tutta la famiglia mette da parte i dispositivi per un'attività comune.", "Noi adulti mettiamo via il telefono quando qualcuno ci parla."],
  ["USCITA REALE/SETTIMANA", "Fuori insieme", "Passeggiata in famiglia", "Programmare un'uscita settimanale all'aperto.", "Invitiamo un amico a fare due passi."],
  ["ATTIVITÀ FISICA DI GRUPPO", "Muoviamoci in compagnia", "Passioni offline", "Svolgere sport o attività fisiche insieme ad amici o familiari.", "Facciamo un gioco di movimento per cinque minuti."],
  ["SOLO CONTENUTI ADATTI ALL'ETÀ", "Un gioco adatto a me", "Controllo classificazioni", "Verificare PEGI, età consigliata e restrizioni delle piattaforme.", "Cerchiamo insieme il simbolo dell’età su un gioco."],
  ["CO-VIEWING OBBLIGATORIO", "Un video da commentare", "Visione condivisa", "Guardare insieme video o programmi e discuterne.", "Guardiamo una scena e raccontiamo cosa ci ha colpito."],
  ["FILTRI TECNICI ATTIVI", "Proviamo i filtri", "Verifica dei blocchi", "Controllare che i filtri funzionino correttamente.", "Controlliamo con un adulto un filtro del dispositivo."],
  ["NIENTE DEVICE IN CAMERA", "Il parcheggio dei telefoni", "Stazione di ricarica comune", "Creare un punto unico dove lasciare i dispositivi la sera.", "Scegliamo dove lasciare i telefoni fuori dalla camera."],
  ["ACCESSO CONCORDATO AGLI ACCOUNT", "Account, decidiamo insieme", "Controllo degli accessi", "Verificare gli account utilizzati dai minori.", "Concordiamo quando e come un adulto può aiutare con un account."],
  ["REPORT GUARDATO INSIEME", "Il tempo di tutti", "Tempo utilizzo", "Analizzare i dati di utilizzo dei dispositivi.", "Confrontiamo il tempo online di ieri con quello che immaginavamo."],
  ["NO APP SENZA APPROVAZIONE", "Prima di installare", "Analisi delle app", "Valutare insieme una nuova applicazione prima dell'installazione.", "Raccontiamo a cosa serve una nuova app, prima di scaricarla."],
  ["REVISIONE PRIVACY", "Cosa sa di noi questa app?", "Pulizia delle autorizzazioni", "Eliminare permessi inutili concessi alle app.", "Controlliamo se una app ha davvero bisogno del microfono."],
  ["NO DEVICE SE SEI CON OSPITI", "Quando arriva un amico", "Gioco da tavolo", "Sostituire gli schermi con attività condivise.", "Decidiamo un gioco da fare insieme senza schermi."],
  ["NIENTE SCREENSHOT SENZA PERMESSO", "Posso condividere la foto?", "Chiedi prima", "Simulare situazioni in cui è necessario chiedere autorizzazione.", "Prima di fare o inviare una foto chiediamo il permesso."],
  ["ACQUISTI IN-APP RENDICONTATI", "Quanto costa davvero?", "Analisi delle microtransazioni", "Esaminare costi e vantaggi degli acquisti in-app.", "Troviamo il prezzo in euro di un oggetto del gioco, senza comprarlo."],
  ["SVEGLIA TRADIZIONALE", "Una sveglia senza telefono", "Sveglia senza smartphone", "Utilizzare una sveglia dedicata al posto del telefono.", "Proviamo una sveglia al posto dello smartphone per una mattina."],
  ["NO PROFILI PUBBLICI", "Chi vede il mio profilo?", "Chi vede il profilo?", "Verificare le impostazioni di visibilità.", "Guardiamo insieme chi può vedere un profilo di un adulto."],
  ["PAUSA OCCHI", "Occhi in pausa", "Guarda lontano", "Distogliere lo sguardo dagli schermi a intervalli regolari.", "Alziamo gli occhi dallo schermo e guardiamo in lontananza."],
  ["COMPITI PRIMA DEGLI SCHERMI", "Prima i compiti, poi il gioco", "Prima il dovere", "Completare i compiti prima dell'intrattenimento digitale.", "Scegliamo un compito da finire prima di giocare."],
  ["NO CYBERBULLISMO / GENTILEZZA", "Chat più gentili", "Messaggi gentili", "Esercitarsi nella comunicazione rispettosa.", "Riscriviamo insieme un messaggio che potrebbe ferire."],
  ["SCONOSCIUTI FUORI DALLE CHAT", "Se scrive uno sconosciuto", "Simulazione di contatto", "Analizzare esempi di messaggi provenienti da sconosciuti.", "Facciamo una prova: non rispondo e chiamo un adulto di fiducia."],
  ["CURA DEL DISPOSITIVO", "Cura del dispositivo", "Aggiornamenti software", "Verificare la presenza di aggiornamenti di sicurezza.", "Verifichiamo se c’è un aggiornamento da fare."],
  ["DIRITTO ALLA DISCONNESSIONE", "Posso rispondere più tardi", "Tempo offline", "Pianificare momenti senza notifiche e dispositivi.", "Scegliamo dieci minuti in cui i messaggi possono aspettare."],
  ["NO APPLICAZIONI SBLOCCATE", "App sicure e autorizzate", "Verifica delle app", "Controllare che le applicazioni installate siano autorizzate.", "Verifichiamo insieme da dove arriva una app."],
  ["VERIFICA DELLE NOTIZIE", "Notizia o invenzione?", "Cacciatori di fake news", "Analizzare e verificare una notizia online.", "Cerchiamo chi ha pubblicato una notizia e quando."],
  ["GESTIONE DELLE NOTIFICHE", "Notifiche, scegliamo noi", "Priorità digitali", "Scegliere quali avvisi sono realmente importanti.", "Mettiamo in silenzio una notifica che ci distrae."],
  ["PULIZIA DIGITALE MENSILE", "Facciamo ordine", "Organizza i contenuti", "Riordinare documenti e cartelle.", "Troviamo insieme un’app che non usiamo più."],
  ["CONDIVISIONE DELLE PASSIONI", "Fammi vedere cosa ti piace", "Mostra il tuo hobby", "Presentare una passione digitale agli altri.", "Mostriamo agli altri il nostro gioco o video preferito."],
  ["CREIAMO QUALCOSA INSIEME", "Creiamo qualcosa insieme", "", "Una volta a settimana si produce qualcosa: un video, una presentazione, una storia illustrata.", "Inventiamo il titolo di una storia da illustrare."],
  ["INSEGNA QUALCOSA AI GENITORI", "Oggi insegno io", "", "Il figlio mostra ai genitori come funziona un'app o un gioco che conosce bene.", "Mostriamo a un adulto un trucco che conosciamo."],
  ["DUE FONTI PRIMA DI CREDERCI", "Due fonti prima di crederci", "", "Prima di condividere una notizia si cerca una seconda fonte, insieme.", "Cerchiamo una seconda fonte per un titolo che ci ha stupito."],
  ["PROGETTO DI FAMIGLIA ONLINE", "Il nostro progetto online", "", "Si pianifica insieme una gita o una ricetta cercando e confrontando informazioni.", "Cerchiamo insieme due idee per la prossima gita."],
].map(([regola,missione,attivita,piena,minima]) => ({regola,missione,attivita,piena,minima}));
const temi = [...classiche, ...estensioni];
const icone = [
  "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 6v6l4 2",
  "M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11ZM17 2v6m-3-3h6",
  "M8 6h8q4 0 5 5l1 6q-1 4-5 1l-2-2H9l-2 2q-4 3-5-1l1-6q1-5 5-5ZM6 11h4m-2-2v4m7-1h.1M18 10h.1",
  "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  "M20 11a8 8 0 0 1-8 8H9l-6 3 1-6a8 8 0 1 1 16-5ZM8 11h.1m4 0h.1m4 0h.1",
  "M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 12l3 3 5-6",
  "M12 2 5 12h3l-5 6h18l-5-6h3L12 2Zm0 16v4",
  "M9 21h6M9 17c0-3-4-3-4-8a7 7 0 1 1 14 0c0 5-4 5-4 8zM12 17v-6l3-3M12 11L9 8"
];
const aree = [
  { titolo:"Tempo e schermi", cerca:/orar|temp[oia]|stacca|spegn|scherm|limit|dipenden|tropp|cellulare|tablet/, proposte:[7, 16, 6, 8, 29, 2], simbolo:icone[0] },
  { titolo:"Sonno e benessere", cerca:/dorm|nott|sonno|lett[o]|sera|sveglia|occhi|movimento|stanc|umore|ansia/, proposte:[1, 14, 22, 24, 10, 29], simbolo:icone[1] },
  { titolo:"Videogiochi e acquisti", cerca:/gioch|gioc[oa]|gaming|playstation|xbox|litig|rabbia|console|fortnite|acquist|spes|soldi|roblox/, proposte:[2, 11, 21, 17, 34, 7], simbolo:icone[2] },
  { titolo:"Studio e concentrazione", cerca:/studi|compit|scuol|concentr|distraz|notific|attenzione/, proposte:[3, 25, 32, 24, 6], simbolo:icone[3] },
  { titolo:"Social e relazioni", cerca:/social|chat|parl|messagg|tiktok|instagram|insult|esclus|comment/, proposte:[5, 26, 20, 27, 23, 29], simbolo:icone[4] },
  { titolo:"Sicurezza e privacy", cerca:/privacy|foto|sconosciut|sicurezz|password|filt[r]|protez|profil|account|primo telefono|smartphone|internet|inappropriat/, proposte:[18, 13, 15, 27, 17, 30, 20, 23, 11], simbolo:icone[5] },
  { titolo:"Tempo insieme in famiglia", cerca:/cen[ae]|pranz|tavol|past[oi]|colazione|insieme|uscir|uscit|amic|sol[oa]|sport|aperto|passeg|noia|genitor|famigl/, proposte:[0, 4, 9, 19, 8, 10, 34, 12], simbolo:icone[6] },
  { titolo:"Autonomia e competenze", cerca:/notizi|fake|fonti|crea|autonom|impar|video|online|rete|contenut|competenz|applicaz/, proposte:[35, 36, 31, 37, 38, 12, 28, 33], simbolo:icone[7] },
];

const isole = ['Porto delle vele', 'Baia dei delfini', 'Isola dei pini', 'Cala delle stelle', 'Faro delle storie'];
const sorprese = [
  'Piegate una barchetta di carta e datele un nome insieme.',
  'Inventate un saluto segreto che solo la vostra famiglia conosce.',
  'Fate un picnic in salotto con un telo e una merenda.',
  'Cercate nel cielo una costellazione e inventatele un nome.',
  'Disegnate una mappa dei vostri posti preferiti e scegliete la prossima gita.'
];
const chiave = 'pcto:semplice:v1';
type Fase = 'scelta' | 'missioni' | 'altro' | 'aiuto' | 'eta' | 'ritmo' | 'proposta' | 'attiva' | 'bilancio' | 'esito' | 'scansione' | 'verifica';
type Esito = 'facile' | 'cosi' | 'difficile';
interface Missione {
  tema: number; // compatibilità con la prima versione
  temi?: number[];
  prima?: number[];
  segni?: number[];
  ruoli?: number[];
  serie?: string;
  medie: boolean;
  taglia: number;
  inizio: number;
  esito?: Esito;
}
interface Viaggio {
  tappe: number;
  vela: number;
  attiva?: Missione;
}
function riprendi(): Viaggio {
  try {
    const v: Viaggio = JSON.parse(localStorage.getItem(chiave) || 'null');
    const a = v?.attiva;
    if (v && Number.isSafeInteger(v.tappe) && v.tappe >= 0 && [0,1,2].includes(v.vela) &&
      (!a || (Number.isInteger(a.tema) && temi[a.tema] && [0,1,2].includes(a.taglia) &&
      Number.isFinite(a.inizio) &&
      (!a.temi || (Array.isArray(a.temi) && a.temi.length && a.temi.length <= 6 && a.temi.every((t,i) => Number.isInteger(t) && temi[t] && (!i || t > a.temi![i-1])))) &&
      (!a.ruoli || (Array.isArray(a.ruoli) && a.ruoli.length && a.ruoli.length <= maxCasa &&
        a.ruoli.every(i => Number.isInteger(i) && ruoliCasa[i]) && /^[0-9A-Z]{6}$/.test(a.serie ?? ''))) &&
      [a.prima,a.segni].every(r => !r || (Array.isArray(r) && (a.ruoli ? r.length === a.ruoli.length*numeroMissioni : [6,temi.length].includes(r.length)) && r.every(n => Number.isInteger(n) && n >= -1 && n <= 127))) && (!a.esito || ['facile','cosi','difficile'].includes(a.esito))))) return v;
  } catch { /* Non leggere altri dati del sito se la memoria locale è indisponibile. */ }
  return {tappe:0, vela:0};
}

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  private readonly dati = inject(DataService);
  private readonly core = inject(RottaCoreService);
  readonly catalogo = signal<AppData | null>(null);
  readonly temi = temi;
  readonly aree = aree;
  ambiti: number[] = [];
  filtro = -1;

  get proposte() {
    const gruppi = this.filtro < 0 ? this.ambiti : [this.filtro];
    return [...new Set(gruppi.flatMap(i => aree[i].proposte))];
  }
  alternaArea(i:number) {
    this.ambiti = this.ambiti.includes(i) ? this.ambiti.filter(x => x !== i) : [...this.ambiti,i];
    this.filtro = -1;
  }
  apriMissioni() {
    this.filtro = -1;
    const temi = this.selezione.filter(i => this.proposte.includes(i));
    this.bozza = {...this.bozza,temi,tema:temi[0] ?? 0};
    this.vai('missioni');
  }
  readonly colori = ['#e95a36','#187d77','#60469d'];
  readonly vele = ['Corallo','Smeraldo','Viola'];
  viaggio = riprendi();
  fase: Fase = this.viaggio.attiva?.esito ? 'esito' : this.viaggio.attiva ? 'attiva' : 'scelta';
  private readonly vista = inject(ChangeDetectorRef);
  readonly ruoliCasa = ruoliCasa;
  readonly limiteCasa = maxCasa;
  readonly rigaCasa = rigaCasa;
  readonly etichette = etichetteCasa;
  gruppo = [...(this.viaggio.attiva?.ruoli ?? [0,1,3])];
  lette = new Set<number>();
  get pagine() { return Math.ceil(this.selezione.length/perPagina(this.gruppo.length)); }
  get totali() { return this.lettura?.ruoli ? geometriaCasa(this.lettura).pagine : 1; }
  get stessaCasa() {
    return this.gruppo.join(',') === this.viaggio.attiva?.ruoli?.join(',');
  }
  cambiaGruppo() {
    const m = this.viaggio.attiva!;
    this.bozza = {...m,temi:m.temi ?? [m.tema]};
    this.vai('proposta');
  }
  lettura?: FoglioSemplice;
  segni = senzaRegistro();
  giorni: string[] = [];
  daFoto = false;
  bozza: Missione = {tema:0, temi:[], medie:false, taglia:0, inizio:0};
  attesa = false;
  avviso = '';
  volatile = false;
  conferma = false;
  private readonly sicurezza = this.core.carica().catch(() => null);

  constructor() {
    this.dati.getAppData().then(({data}) => this.catalogo.set(data)).catch(() => this.catalogo.set(null));
  }

  get corrente() {
    return ['attiva','bilancio','esito'].includes(this.fase) && this.viaggio.attiva ? this.viaggio.attiva : this.bozza;
  }
  get selezione() { return this.bozza.temi ?? [this.bozza.tema]; }
  scheda(i:number, m: Missione = this.bozza) {
    const t = temi[i];
    const catalogo = this.catalogo();
    const idee = Object.values(catalogo?.activities ?? {}).filter(a => a.regola === t.regola);
    const domande = (catalogo?.testQuestions ?? []).filter(q => q.se_si === t.regola || q.se_no === t.regola);
    const fonte = catalogo?.rules[t.regola];
    let gesto = t.piena;
    let idea = '';
    if ('attivita' in t) {
      const attivita = idee.find(a => a.nome === t.attivita);
      if (attivita?.descrizione && attivita.descrizione.length <= 125) gesto = attivita.descrizione;
      if (m.taglia === 1 && !/^una volta/i.test(gesto)) {
        gesto = 'Una volta questa settimana: ' + gesto.charAt(0).toLowerCase() + gesto.slice(1);
      }
      if (m.taglia === 2) gesto = t.minima;
      idea = m.medie ? 'Lasciamo decidere ai ragazzi come organizzarsi. Cosa serve da noi adulti?' : 'Facciamo vedere come si fa e poi proviamo insieme.';
    } else {
      gesto = [t.piena,t.breve,t.minima][m.taglia];
      idea = m.medie ? t.grandi : t.piccoli;
    }
    return {i,titolo:t.missione,gesto,idea,fonte,idee,domande};
  }
  get schede() {
    const m = this.corrente;
    return (m.temi ?? [m.tema]).map(i => this.scheda(i,m));
  }
  get isola() { return isole[this.viaggio.tappe % isole.length]; }
  get sorpresa() { return sorprese[(this.viaggio.tappe - 1 + sorprese.length) % sorprese.length]; }
  get data() {
    const giorno = new Date(this.corrente.inizio);
    giorno.setDate(giorno.getDate()+7);
    return giorno;
  }
  get scadenza() {
    return this.data.toLocaleDateString('it-IT', {weekday:'long', day:'numeric', month:'long'});
  }
  get pronta() { return Date.now() >= this.data.getTime(); }
  vai(fase: Fase) {
    if (fase === 'scansione' && this.fase !== 'scansione') this.azzeraFoto();
    this.fase = fase;
    this.vista.markForCheck();
    this.avviso = '';
    this.conferma = false;
    requestAnimationFrame(() => {
      document.querySelector<HTMLElement>('app-home h1')?.focus({preventScroll: true});
      window.scrollTo({top:0, behavior:'instant'});
    });
  }
  scegli(i: number) {
    if (!this.selezione.includes(i) && this.selezione.length >= 6) return;
    const scelte = this.selezione.includes(i) ? this.selezione.filter(n => n !== i) : [...this.selezione,i].sort((a,b) => a-b);
    this.bozza = {...this.bozza, temi:scelte, tema:scelte[0] ?? 0};
  }
  rivedi() {
    this.filtro = -1;
    if (!this.ambiti.length || !this.selezione.every(i => this.proposte.includes(i))) {
      this.ambiti = [...new Set(this.selezione.map(i => aree.findIndex(a => a.proposte.includes(i))))];
    }
    this.vai('missioni');
  }
  modifica() {
    const m = this.viaggio.attiva!;
    this.bozza = {...m, temi:m.temi ?? [m.tema]};
    this.ambiti = [...new Set(this.selezione.map(i => aree.findIndex(a => a.proposte.includes(i))))];
    this.filtro = -1;
    this.vai('scelta');
  }
  async cerca(frase: string) {
    const testo = frase.trim().toLowerCase();
    if (!testo || this.attesa) return;
    this.attesa = true;
    const core = await this.sicurezza;
    this.attesa = false;
    if (this.fase !== 'altro') return;
    if (!core || cercaParoleSegnale(core,[testo]).length || /ricatt|minacc|bullism|suicid|adesc|autoles|morire|foto intim|farmi male|farsi male|fa male|ferirsi/.test(testo)) {
      this.vai('aiuto');
      return;
    }
    const risultati = aree.map((a,i) => a.cerca.test(testo) ? i : -1).filter(i => i >= 0);
    this.vista.markForCheck();
    if (risultati.length) {
      this.ambiti = [...new Set([...this.ambiti,...risultati])];
      this.filtro = -1;
      this.vai('scelta');
    }
    else this.avviso = 'Non ho trovato una corrispondenza. Scegli il tema più vicino o prova il questionario facoltativo.';
  }
  proponi(taglia: number) {
    this.bozza.taglia = taglia;
    this.vai('proposta');
  }
  private salva(viaggio: Viaggio) {
    this.viaggio = viaggio;
    try {
      localStorage.setItem(chiave, JSON.stringify(viaggio));
      this.volatile = false;
    } catch { this.volatile = true; }
  }
  accetta() {
    if (!this.selezione.length) return;
    const m = this.viaggio.attiva;
    const ruoli = [...this.gruppo];
    const precedente = this.stessaCasa ? (m?.esito ? m.segni : m?.prima) : undefined;
    const prima = precedente ?? senzaRegistro(ruoli.length);
    const serie = Math.floor(Math.random()*36**6).toString(36).toUpperCase().padStart(6,'0');
    const oggi = new Date().setHours(0,0,0,0);
    const prossima = new Date(m?.inizio ?? oggi);
    if (m?.esito) prossima.setDate(prossima.getDate()+7);
    const inizio = m ? (m.esito ? Math.max(oggi,prossima.setHours(0,0,0,0)) : m.inizio) : oggi;
    this.salva({...this.viaggio, attiva:{...this.bozza, ruoli, serie, prima, inizio, esito:undefined, segni:undefined}});
    this.vai('attiva');
    this.stampa();
  }
  get foglio(): FoglioSemplice {
    const m = this.viaggio.attiva!;
    return {ruoli:m.ruoli, serie:m.serie, temi:m.temi ?? [m.tema], medie:m.medie, taglia:m.taglia, inizio:m.inizio,
      prima:m.prima ?? senzaRegistro(), tappe:this.viaggio.tappe, vela:this.viaggio.vela};
  }
  async stampa() {
    this.avviso = '';
    this.attesa = true;
    const foglio = this.foglio;
    const schede = this.schede;
    try {
      const { stampaMissioni } = await import('../../rotta/stampe');
      stampaMissioni(foglio, schede);
    } catch {
      this.avviso = 'Non riesco a creare il PDF. Riprova o compila la settimana a mano.';
    } finally {
      this.attesa = false;
      this.vista.markForCheck();
    }
  }
  azzeraFoto() {
    this.lette.clear();
    this.lettura = undefined;
    this.segni = senzaRegistro();
    this.avviso = '';
  }
  async leggiFoto(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file || this.attesa) return;
    this.avviso = '';
    this.attesa = true;
    try {
      const { leggiFotoDiario, chiaveCerchio } = await import('../../rotta/omr');
      const lettura = await leggiFotoDiario(file, qr => {
        const f = leggiSemplice(qr ?? '');
        if (!f) throw new Error();
        return schemaCasa(f);
      },qrMissioni);
      if (this.fase !== 'scansione') return;
      const f = leggiSemplice(lettura.qr ?? '');
      if (!f) throw new Error();
      if (this.lettura && codiceSemplice({...this.lettura,pagina:0}) !== codiceSemplice({...f,pagina:0})) {
        this.avviso = 'Questo foglio appartiene a un altro PDF. Scegli una pagina dello stesso documento o ricomincia.';
        return;
      }
      if (!this.lettura) {
        this.lettura = f;
        this.segni = senzaRegistro(f.ruoli?.length);
      }
      const ids = f.ruoli ? geometriaCasa(f).ids : f.temi;
      ids.forEach((id,r) => etichetteCasa(f.ruoli).forEach((_,p) => {
        const indice = rigaCasa(id,p);
        this.segni[indice] = 0;
        for (let g = 0; g < 7; g++) {
          if (lettura.pieni.has(chiaveCerchio(String(f.ruoli ? id : r),p,g))) this.cambia(indice,g);
        }
      }));
      this.lette.add(f.pagina ?? 0);
      if (this.lette.size === this.totali) this.verifica(f,true);
      else {
        const mancanti = Array.from({length:this.totali},(_,p) => p).filter(p => !this.lette.has(p));
        this.avviso = 'Pagine lette: '+this.lette.size+' su '+this.totali+'. Da fotografare: '+mancanti.map(p => p+1).join(', ')+'.';
      }
    } catch {
      if (this.fase === 'scansione') this.avviso = 'Non leggo il foglio. Riprova in buona luce, con il QR in alto a destra e i quattro quadrati visibili, oppure usa il codice in basso.';
    } finally {
      this.attesa = false;
      this.vista.markForCheck();
    }
  }
  daCodice(codice:string) {
    const f = leggiSemplice(codice);
    if (f) this.verifica(f);
    else this.avviso = 'Controlla il codice in fondo alla pagina, compresi i trattini.';
  }
  verifica(f:FoglioSemplice, foto = false) {
    this.lettura = f;
    this.daFoto = foto;
    if (!foto) this.segni = senzaRegistro(f.ruoli?.length);
    const attiva = this.viaggio.attiva;
    const stessa = attiva && f.serie === attiva.serie && f.inizio === attiva.inizio;
    f.temi.forEach(id => etichetteCasa(f.ruoli).forEach((_,p) => {
      const k = rigaCasa(id,p);
      if (this.segni[k] < 0) this.segni[k] = stessa ? Math.max(0,attiva.segni?.[k] ?? 0) : 0;
    }));
    this.giorni = Array.from({length:7}, (_,i) => {
      const d = new Date(f.inizio);
      d.setDate(d.getDate()+i);
      return d.toLocaleDateString('it-IT',{weekday:'short',day:'numeric'});
    });
    this.vai('verifica');
  }
  dataFoglio(f:FoglioSemplice) {
    return new Date(f.inizio).toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'});
  }
  pieno(i:number,g:number) { return !!(this.segni[i] & (1 << g)); }
  cambia(i:number,g:number) { this.segni[i] ^= 1 << g; }
  conta(n:number) { return n.toString(2).split('1').length - 1; }
  confermaFoglio() {
    const {tappe,vela,pagina,...m} = this.lettura!;
    this.gruppo = [...(m.ruoli ?? [0,1,3])];
    this.salva({tappe,vela,attiva:{...m,tema:m.temi[0],segni:[...this.segni]}});
    this.vai('bilancio');
  }
  rispondi(esito: Esito) {
    const attiva = this.viaggio.attiva;
    if (!attiva || attiva.esito) return;
    this.salva({...this.viaggio, tappe:this.viaggio.tappe + 1, attiva:{...attiva, esito}});
    this.vai('esito');
  }
  riprova(riduci: boolean) {
    const attiva = this.viaggio.attiva!;
    this.bozza = {...attiva, taglia: Math.min(2,attiva.taglia + Number(riduci)), esito:undefined};
    this.vai('proposta');
  }
  torna() {
    this.vai(this.viaggio.attiva?.esito ? 'esito' : this.viaggio.attiva ? 'attiva' : 'scelta');
  }
  colora(vela: number) { this.salva({...this.viaggio,vela}); }
  cancella() {
    try { localStorage.removeItem(chiave); } catch { this.volatile = true; }
    this.bozza = {tema:0,temi:[],medie:false,taglia:0,inizio:0};
    this.ambiti = [];
    this.filtro = -1;
    this.lettura = undefined;
    this.segni = senzaRegistro();
    this.gruppo = [0,1,3];
    this.azzeraFoto();
    this.viaggio = {tappe:0,vela:0};
    this.vai('scelta');
  }
}
