import { ChangeDetectorRef, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RdBarca, livelloBarca } from '../../rotta/barca';
import { RdNavigazione, ScoglioSettimana, statoMare } from '../../rotta/navigazione';
import { DataService, AppData } from '../../services/data.service';
import { RottaCoreService, cercaParoleSegnale } from '../../rotta/core';

import { FoglioSemplice, regaliBarca, contaRegali, SettimanaPassata, Totale, comprimiStorico, leggiSemplice, senzaRegistro, maxCasa, ruoliCasa, rigaCasa, etichetteCasa, perPagina, numeroMissioni, codiceSemplice } from '../../rotta/codici';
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
// Categorie del database → aree della versione semplice.
const areeDaCategoria: Record<string,number[]> = {
  'dipendenza':[0,2], 'cyberbullismo':[4], 'isolamento':[6,4], 'privacy':[5],
  'contenuti-inappropriati':[5], 'salute-mentale':[1], 'salute-fisica':[1], 'impatto-cognitivo':[3,7]
};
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

/**
 * Un'isola per area: la barca arriva all'isola dell'area più presente tra le missioni
 * della settimana. Ogni isola regala due oggetti legati al tema (indici di `regaliBarca`).
 */
const isole = [
  { nome:'Isola delle Clessidre', regali:[5, 8] },
  { nome:'Baia del Sonno', regali:[2, 9] },
  { nome:'Porto dei Giochi', regali:[1, 10] },
  { nome:'Isola dei Libri', regali:[4, 11] },
  { nome:'Baia dei Delfini', regali:[0, 12] },
  { nome:'Isola della Nebbia', regali:[6, 13] },
  { nome:'Isola dei Falò', regali:[3, 14] },
  { nome:'Faro delle Scoperte', regali:[7, 15] },
];
/** Area principale di una missione: la prima area che la propone. */
const areaDi = (id:number) => Math.max(0, aree.findIndex(a => a.proposte.includes(id)));
const sorprese = [
  'Piegate una barchetta di carta e datele un nome insieme.',
  'Inventate un saluto segreto che solo la vostra famiglia conosce.',
  'Fate un picnic in salotto con un telo e una merenda.',
  'Cercate nel cielo una costellazione e inventatele un nome.',
  'Disegnate una mappa dei vostri posti preferiti e scegliete la prossima gita.'
];
type Fase = 'scelta' | 'missioni' | 'altro' | 'trovate' | 'aiuto' | 'eta' | 'proposta' | 'attiva' | 'bilancio' | 'esito' | 'scansione' | 'verifica';
type Esito = 'facile' | 'cosi' | 'difficile';
interface Missione {
  tema: number; // compatibilità con la prima versione
  temi?: number[];
  storico?: SettimanaPassata[];
  totale?: Totale;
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
  regali?: number;
  attiva?: Missione;
}
@Component({
  selector: 'app-home',
  imports: [RouterLink, RdBarca, RdNavigazione],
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
  viaggio: Viaggio = {tappe:0,vela:0,regali:0};
  readonly regaliBarca = regaliBarca;
  regaloSettimana = -1;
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
  formato: 'word'|'pdf' = 'pdf';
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
  /** Missioni della settimana in corso o, se non c'è, quelle che si stanno scegliendo. */
  private get missioniRotta() {
    const m = this.viaggio.attiva;
    return m ? (m.temi ?? [m.tema]) : this.selezione;
  }
  /** Area più rappresentata tra le missioni (a parità vince la prima scelta). */
  get areaIsola() {
    const conteggi = new Map<number,number>();
    for (const id of this.missioniRotta) conteggi.set(areaDi(id), (conteggi.get(areaDi(id)) ?? 0) + 1);
    let migliore = -1;
    for (const [area,n] of conteggi) if (migliore < 0 || n > conteggi.get(migliore)!) migliore = area;
    return migliore < 0 ? this.viaggio.tappe % isole.length : migliore;
  }
  get isola() { return isole[this.areaIsola].nome; }
  /** La barca cresce con le settimane: barchetta, poi veliero a due e a tre alberi. */
  get livello() { return livelloBarca(this.viaggio.tappe); }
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
  frasi: string[] = [];
  suggerimenti: string[] = [];
  trovate: {id:string; nome:string; descrizione:string; link:string; frasi:string[]; aree:number[]}[] = [];
  private richiestaSuggerimenti = 0;
  caricoElenco = false;
  async suggerisci(testo:string) {
    const richiesta = ++this.richiestaSuggerimenti;
    const parziale = testo.trim();
    this.caricoElenco = parziale.length >= 3 && !this.catalogo();
    const elenco = parziale.length < 3 ? [] : await this.dati.suggerisciKeywords(parziale).catch(() => []);
    if (richiesta !== this.richiestaSuggerimenti) return;
    this.caricoElenco = false;
    this.suggerimenti = elenco.filter(f => !this.frasi.includes(f)).slice(0,6);
    this.vista.markForCheck();
  }
  aggiungiFrase(frase:string, campo?:HTMLTextAreaElement) {
    const testo = frase.trim().slice(0,220);
    if (!testo || this.frasi.length >= 3 || this.frasi.includes(testo)) return;
    this.frasi = [...this.frasi,testo];
    this.suggerimenti = [];
    if (campo) campo.value = '';
  }
  togliFrase(frase:string) { this.frasi = this.frasi.filter(f => f !== frase); }
  async cerca(testoLibero: string) {
    const frasi = [...this.frasi, testoLibero.trim()].filter(Boolean);
    if (!frasi.length || this.attesa) return;
    this.attesa = true;
    try {
      const core = await this.sicurezza;
      if (this.fase !== 'altro') return;
      const unite = frasi.join(' ').toLowerCase();
      if (!core || cercaParoleSegnale(core,frasi).length || /ricatt|minacc|bullism|suicid|adesc|autoles|morire|foto intim|farmi male|farsi male|fa male|ferirsi/.test(unite)) {
        this.vai('aiuto');
        return;
      }
      const risultati = await this.dati.analizzaPreoccupazioni(frasi);
      if (this.fase !== 'altro') return;
      this.trovate = risultati.map(r => ({...r, aree:areeDaCategoria[r.id] ?? []})).filter(r => r.aree.length);
      if (!this.trovate.length) {
        this.avviso = 'Non ho trovato preoccupazioni simili. Prova con altre parole, scegli un’area o prova il questionario.';
        return;
      }
      this.ambiti = [...new Set(this.trovate.flatMap(r => r.aree))];
      this.filtro = -1;
      this.vai('trovate');
    } catch {
      this.avviso = 'L’elenco delle preoccupazioni non è disponibile adesso. Scegli direttamente un’area.';
    } finally {
      this.attesa = false;
      this.vista.markForCheck();
    }
  }

  private salva(viaggio: Viaggio) {
    // Solo RAM: chiudere o ricaricare la pagina termina la sessione.
    this.viaggio = viaggio;
  }
  accetta(formato:'pdf'|'word') {
    if (!this.selezione.length) return;
    const m = this.viaggio.attiva;
    const ruoli = [...this.gruppo];
    // Lo storico cresce di una settimana ogni volta che si chiude un bilancio.
    let passato = {storico:[] as SettimanaPassata[], totale:undefined as Totale|undefined};
    if (m && this.stessaCasa) {
      const storico = m.esito && m.segni ? [...(m.storico ?? []),this.settimanaChiusa(m)] : m.storico ?? [];
      passato = comprimiStorico(storico,m.totale,ruoli.length);
    }
    const serie = Math.floor(Math.random()*36**6).toString(36).toUpperCase().padStart(6,'0');
    const oggi = new Date().setHours(0,0,0,0);
    const prossima = new Date(m?.inizio ?? oggi);
    if (m?.esito) prossima.setDate(prossima.getDate()+7);
    const inizio = m ? (m.esito ? Math.max(oggi,prossima.setHours(0,0,0,0)) : m.inizio) : oggi;
    this.salva({...this.viaggio, attiva:{...this.bozza, ruoli, serie, ...passato, inizio, taglia:0, esito:undefined, segni:undefined}});
    this.vai('attiva');
    this.stampa(formato);
  }
  get foglio(): FoglioSemplice {
    const m = this.viaggio.attiva!;
    return {ruoli:m.ruoli, serie:m.serie, temi:m.temi ?? [m.tema], medie:m.medie, taglia:m.taglia, inizio:m.inizio,
      prima:senzaRegistro(m.ruoli?.length), storico:m.storico, totale:m.totale,
      tappe:this.viaggio.tappe-Number(!!m.esito), vela:this.viaggio.vela, regali:this.viaggio.regali ?? 0};
  }
  async stampa(formato:'pdf'|'word'='pdf') {
    if (this.attesa) return;
    this.formato = formato;
    this.avviso = '';
    this.attesa = true;
    const foglio = this.foglio;
    const schede = this.schede;
    try {
      const segni = this.viaggio.attiva?.segni;
      const { stampaMissioni,salvaWord } = await import('../../rotta/stampe');
      if (formato === 'word') await salvaWord(foglio,schede,segni);
      else stampaMissioni(foglio,schede,segni);
    } catch {
      this.avviso = 'Non riesco a creare il documento. Riprova o compila la settimana a mano.';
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
      if (file.size > 25000000) {
        this.avviso = 'Il file supera 25 MB. Usa le foto delle singole pagine.';
        return;
      }
      const { leggiWord, paginePdf } = await import('../../rotta/omr');
      if (/\.docx$/i.test(file.name)) {
        const {f,segni} = await leggiWord(file);
        if (this.fase !== 'scansione') return;
        this.azzeraFoto();
        this.segni = segni;
        this.verifica(f,true);
        return;
      }
      if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') {
        this.azzeraFoto();
        for await (const pagina of paginePdf(file)) {
          if (this.fase !== 'scansione') return;
          await this.leggiPagina(pagina);
        }
      } else await this.leggiPagina(file);
      if (this.fase === 'scansione' && this.lettura && this.lette.size === this.totali) this.verifica(this.lettura,true);
    } catch {
      if (this.fase !== 'scansione') return;
      if (/\.docx$/i.test(file.name)) this.avviso = 'Controlla che sia il Word di Rotta Digitale, con codice e tabelle originali. Usa solo X o celle vuote.';
      else if (/\.pdf$/i.test(file.name)) this.avviso = 'Non leggo il PDF. Usa il PDF di Rotta Digitale o una scansione nitida, con tutti e quattro gli angoli. Per Google Docs scegli il formato Word.';
      else this.avviso = 'Non leggo il foglio. Riprova in buona luce, con il QR in alto a destra e i quattro quadrati visibili, oppure usa il codice in basso.';
    } finally {
      this.attesa = false;
      this.vista.markForCheck();
    }
  }
  private async leggiPagina(pagina:Blob) {
    const { leggiFotoDiario, chiaveCerchio } = await import('../../rotta/omr');
    const lettura = await leggiFotoDiario(pagina, qr => {
      const f = leggiSemplice(qr ?? '');
      if (!f) throw new Error();
      return schemaCasa(f);
    },qrMissioni);
    if (this.fase !== 'scansione') return;
    const f = leggiSemplice(lettura.qr ?? '');
    if (!f) throw new Error();
    if (this.lettura && codiceSemplice({...this.lettura,pagina:0}) !== codiceSemplice({...f,pagina:0})) {
      throw new Error('Documento diverso');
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
    if (this.lette.size < this.totali) {
      const mancanti = Array.from({length:this.totali},(_,p) => p).filter(p => !this.lette.has(p));
      this.avviso = 'Pagine lette: '+this.lette.size+' su '+this.totali+'. Da fotografare: '+mancanti.map(p => p+1).join(', ')+'.';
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
  settimanaChiusa(m:Missione): SettimanaPassata {
    const temi = m.temi ?? [m.tema];
    const n = m.ruoli?.length ?? 1;
    return {temi,conteggi:temi.flatMap(id => Array.from({length:n},(_,p) => this.conta(Math.max(0,m.segni?.[rigaCasa(id,p)] ?? 0))))};
  }
  /** Giorni della settimana precedente per una missione e una persona; -1 se la missione non c’era. */
  scorsa(m:Missione,id:number,p:number) {
    const s = m.storico?.at(-1);
    const i = s ? s.temi.indexOf(id) : -1;
    return s && i >= 0 ? s.conteggi[i*(m.ruoli?.length ?? 1)+p] : -1;
  }
  /** Settimane concluse, la più vecchia per prima, con i giorni segnati da ciascuno. */
  viaggioFamiglia(m:Missione) {
    const n = m.ruoli?.length ?? 1;
    const storico = m.storico ?? [];
    const settimane = storico.map((s,k) => ({
      numero:this.viaggio.tappe-Number(!!m.esito)-storico.length+k+1,
      possibili:7*s.temi.length,
      titoli:s.temi.map(id => temi[id].missione),
      giorni:Array.from({length:n},(_,p) => s.temi.reduce((t,_,i) => t+s.conteggi[i*n+p],0))
    }));
    if (m.segni) {
      const chiusa = this.settimanaChiusa(m);
      settimane.push({numero:this.viaggio.tappe+Number(!m.esito),possibili:7*chiusa.temi.length,
        titoli:chiusa.temi.map(id => temi[id].missione),
        giorni:Array.from({length:n},(_,p) => chiusa.temi.reduce((t,_,i) => t+chiusa.conteggi[i*n+p],0))});
    }
    const giorni = Array.from({length:n},(_,p) => (m.totale?.giorni[p] ?? 0)+settimane.reduce((t,s) => t+s.giorni[p],0));
    const possibili = (m.totale?.possibili ?? 0)+settimane.reduce((t,s) => t+s.possibili,0);
    return {settimane,riassunte:m.totale?.settimane ?? 0,giorni,possibili,nomi:etichetteCasa(m.ruoli)};
  }
  dataFoglio(f:FoglioSemplice) {
    return new Date(f.inizio).toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'});
  }
  pieno(i:number,g:number) { return !!(this.segni[i] & (1 << g)); }
  cambia(i:number,g:number) { this.segni[i] ^= 1 << g; }
  conta(n:number) { return n.toString(2).split('1').length - 1; }
  confermaFoglio() {
    const {tappe,vela,pagina,regali,...m} = this.lettura!;
    this.regaloSettimana = -1;
    this.gruppo = [...(m.ruoli ?? [0,1,3])];
    this.salva({tappe,vela,regali:regali ?? 0,attiva:{...m,tema:m.temi[0],segni:[...this.segni]}});
    this.vai('bilancio');
  }
  rispondi(esito: Esito) {
    const attiva = this.viaggio.attiva;
    if (!attiva || attiva.esito) return;
    this.salva({...this.viaggio, tappe:this.viaggio.tappe + 1, attiva:{...attiva, esito}});
    this.vai('esito');
  }
  riprova() {
    const attiva = this.viaggio.attiva!;
    this.bozza = {...attiva, taglia:0, esito:undefined};
    this.vai('proposta');
  }
  torna() {
    this.vai(this.viaggio.attiva?.esito ? 'esito' : this.viaggio.attiva ? 'attiva' : 'scelta');
  }
  /** Un regalo per ogni settimana conclusa: si sceglie all'arrivo sull'isola e finisce nel QR. */
  get puoiScegliereRegalo() {
    const r = this.viaggio.regali ?? 0;
    return !!this.viaggio.attiva?.esito && contaRegali(r) < this.viaggio.tappe && contaRegali(r) < regaliBarca.length;
  }
  /** Regali delle isole legate alle aree delle missioni; se li avete già tutti, ogni regalo rimasto. */
  get regaliOfferti() {
    const areeMissioni = [...new Set([this.areaIsola, ...this.missioniRotta.map(areaDi)])];
    const vicini = areeMissioni.flatMap(a => isole[a].regali).filter(i => !this.haRegalo(i));
    return vicini.length ? vicini : regaliBarca.map((_,i) => i).filter(i => !this.haRegalo(i));
  }
  /** Isola che offre un regalo, per spiegare da dove arriva. */
  isolaDelRegalo(i:number) { return isole.find(x => x.regali.includes(i))?.nome ?? ''; }
  scegliRegalo(i:number) {
    if (!this.puoiScegliereRegalo) return;
    this.regaloSettimana = i;
    this.salva({...this.viaggio,regali:(this.viaggio.regali ?? 0) | (1 << i)});
  }
  haRegalo(i:number) { return !!((this.viaggio.regali ?? 0) & (1 << i)); }
  /** Quota di giorni segnati da tutta la famiglia, per missione della settimana corrente. */
  quota(id:number) {
    const m = this.viaggio.attiva;
    if (!m?.segni) return -1;
    const n = m.ruoli?.length ?? 1;
    let giorni = 0;
    for (let p = 0; p < n; p++) giorni += this.conta(Math.max(0,m.segni[rigaCasa(id,p)] ?? 0));
    return giorni / (7*n);
  }
  /** Esito della missione nella settimana registrata: medaglia (mare calmo o mosso) o teschio (agitato). */
  segnoMissione(id:number): '' | 'medaglia' | 'teschio' {
    const m = this.viaggio.attiva;
    if (!m?.segni || !(m.temi ?? [m.tema]).includes(id)) return '';
    return statoMare(this.quota(id)) === 2 ? 'teschio' : 'medaglia';
  }
  get haScogliAgitati() { return this.missioniMare.some(s => statoMare(s.quota) === 2); }
  get missioniMare(): ScoglioSettimana[] {
    return this.schede.map(s => ({titolo:s.titolo, quota:Math.max(0,this.quota(s.i))}));
  }
  /** Scogli dell'illustrazione: uno per missione (max 4), mare neutro finché la settimana non è registrata. */
  get scogliPaesaggio() {
    const posti = [[150,288],[208,286],[262,268],[104,284]];
    const missioni = this.viaggio.attiva ? (this.viaggio.attiva.temi ?? [this.viaggio.attiva.tema]) : this.selezione;
    const ids = missioni.length ? missioni.slice(0,4) : [-1,-1,-1];
    return ids.map((id,k) => {
      const q = id >= 0 ? this.quota(id) : -1;
      return {x:posti[k][0], y:posti[k][1], mare:q < 0 ? -1 : statoMare(q)};
    });
  }
  colora(vela: number) { this.salva({...this.viaggio,vela}); }
  cancella() {
    this.bozza = {tema:0,temi:[],medie:false,taglia:0,inizio:0};
    this.ambiti = [];
    this.frasi = [];
    this.trovate = [];
    this.filtro = -1;
    this.lettura = undefined;
    this.segni = senzaRegistro();
    this.gruppo = [0,1,3];
    this.azzeraFoto();
    this.regaloSettimana = -1;
    this.viaggio = {tappe:0,vela:0,regali:0};
    this.vai('scelta');
  }
}
