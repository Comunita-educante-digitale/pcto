/**
 * Le missioni di famiglia, le aree e le isole. Registro append-only: la posizione di una missione
 * è il suo identificativo sui fogli stampati, quindi si aggiunge solo in fondo.
 */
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
    piena: 'Durante i compiti il telefono resta in un’altra stanza: anche vicino e spento distrae. Sulla scrivania solo ciò che serve. Anche gli adulti silenziano il telefono.',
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
  ["PAUSA OCCHI", "Occhi in pausa", "", "Ogni 20 minuti di schermo guardiamo per 20 secondi qualcosa a circa 6 metri di distanza.", "Alziamo gli occhi dallo schermo e guardiamo in lontananza."],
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

/** Missioni aggiunte dopo le prime 39. `una`: si svolge una volta sola. `dopo`: missione da cui parte. */
interface Nuova { regola:string; missione:string; piena:string; una:boolean; dopo:number; attivita:string; minima:string }
const nuova = (regola:string, missione:string, piena:string, dopo:number, una = false): Nuova =>
  ({regola,missione,piena,dopo,una,attivita:'',minima:piena});

const successive: Nuova[] = [
  // 39-43: nascono da una missione una tantum completata (vedi `generate`).
  nuova("NIENTE DEVICE IN CAMERA", "Il telefono dorme alla stazione", "Hai rispettato la regola? Il tuo telefono è rimasto in carica nella stazione di ricarica?", 14),
  nuova("LIMITI ORARI CONCORDATI", "L’orario ha retto?", "Hai rispettato l’orario deciso insieme? Quando è arrivata l’ora, hai spento lo schermo?", 7),
  nuova("ZONE OFF-LIMITS", "La zona senza schermi ha retto?", "Hai lasciato i dispositivi fuori dalla zona che avete scelto insieme?", 6),
  nuova("SOLO CONTENUTI ADATTI ALL'ETÀ", "Solo giochi controllati", "Hai giocato solo ai giochi che avete controllato insieme? Se non hai giocato, vale come sì.", 11),
  nuova("GESTIONE DELLE NOTIFICHE", "Notifiche ancora in silenzio", "Le notifiche che avete deciso di spegnere sono rimaste in silenzio?", 32),
  // 44-67: missioni del livello 1, tre per area nell’ordine delle aree.
  nuova("LIMITI ORARI CONCORDATI", "Prima di accendere, un perché", "Prima di prendere lo schermo diciamo a cosa ci serve e per quanto tempo. Vale anche per gli adulti.", 7),
  nuova("ZONE OFF-LIMITS", "Viaggi senza schermi", "In auto, sui mezzi o a piedi lasciamo gli schermi in tasca: parliamo o guardiamo fuori.", 6),
  nuova("REPORT GUARDATO INSIEME", "Il nostro obiettivo di tempo", "Guardiamo insieme il tempo di utilizzo, scegliamo un’app da usare meno e scriviamo l’obiettivo.", 16, true),
  nuova("SPEGNIMENTO SERALE", "Il rito della buonanotte", "Ogni sera ripetiamo lo stesso rito senza schermi: lettura, musica o quattro chiacchiere.", 1),
  nuova("SVEGLIA TRADIZIONALE", "Mattina senza schermi", "Dal risveglio all’uscita di casa lasciamo gli schermi spenti.", 22),
  nuova("ATTIVITÀ FISICA DI GRUPPO", "Un’ora di movimento", "Ci muoviamo almeno un’ora al giorno, anche a pezzi: a piedi, in bici, con lo sport o giocando all’aperto.", 10),
  nuova("ACQUISTI IN-APP RENDICONTATI", "Il patto degli acquisti", "Scriviamo insieme quanto si può spendere nei giochi e chi deve dire di sì prima di ogni acquisto.", 21, true),
  nuova("STOP SE C'È NERVOSISMO", "Mi fermo prima di arrabbiarmi", "Se sale il nervosismo mettiamo in pausa, beviamo un bicchiere d’acqua e decidiamo dopo se riprendere.", 2),
  nuova("CO-VIEWING OBBLIGATORIO", "Un adulto prova il gioco", "Un adulto prova il gioco preferito dei ragazzi e si fa spiegare le regole.", 11, true),
  nuova("STUDIO SENZA DISTRAZIONI", "Studio a tappe", "Studiamo venticinque minuti senza telefono, poi cinque di pausa lontano dagli schermi.", 3),
  nuova("COMPITI PRIMA DEGLI SCHERMI", "Preparo la scrivania", "Prima di iniziare teniamo sulla scrivania solo ciò che serve. Il telefono va in un’altra stanza.", 25),
  nuova("STUDIO SENZA DISTRAZIONI", "Il calendario dei compiti", "Prepariamo e appendiamo un calendario di carta con compiti, verifiche e tempo libero.", 25, true),
  nuova("NO CYBERBULLISMO / GENTILEZZA", "Rileggo prima di inviare", "Prima di mandare un messaggio lo rileggiamo e ci chiediamo: lo direi a voce?", 26),
  nuova("SCONOSCIUTI FUORI DALLE CHAT", "Il patto delle chat di gruppo", "Scriviamo tre regole per le chat: cosa non si manda, quando si esce, a chi si chiede aiuto.", 27, true),
  nuova("DIALOGO APERTO", "Una cosa bella e una meno bella", "A fine giornata ognuno racconta una cosa bella e una meno bella vista online. Si può anche passare.", 5),
  nuova("ACCESSO CONCORDATO AGLI ACCOUNT", "Password robuste", "Creiamo password lunghe e diverse per gli account importanti e attiviamo la verifica in due passaggi.", 15, true),
  nuova("REVISIONE PRIVACY", "Posizione spenta", "Controlliamo quali app conoscono la posizione e togliamo il permesso a quelle che non ne hanno bisogno.", 18, true),
  nuova("NO APP SENZA APPROVAZIONE", "Chiedo prima di cliccare", "Davanti a un link, un download o una richiesta strana ci fermiamo e chiediamo a qualcuno di casa.", 27),
  nuova("PASTI SENZA SCHERMI", "Un altro pasto insieme", "Dopo la cena, togliamo gli schermi anche da colazione, pranzo o merenda.", 0),
  nuova("USCITA REALE/SETTIMANA", "Mezza giornata senza schermi", "Organizziamo mezza giornata insieme con gli schermi spenti. Il programma lo scelgono i ragazzi.", 9, true),
  nuova("ESEMPIO GENITORIALE", "Quando mi parli, ti guardo", "Quando qualcuno ci parla mettiamo giù lo schermo e lo guardiamo negli occhi.", 8),
  nuova("VERIFICA DELLE NOTIZIE", "La notizia del giorno", "Scegliamo una notizia, cerchiamo chi l’ha scritta e quando, e decidiamo se è affidabile.", 31),
  nuova("CREIAMO QUALCOSA INSIEME", "Il nostro primo progetto digitale", "Realizziamo un video, una presentazione o una storia illustrata e mostriamoli a qualcuno.", 35, true),
  nuova("INSEGNA QUALCOSA AI GENITORI", "Una lezione per gli adulti", "I ragazzi preparano una breve lezione su un’app e rispondono alle domande degli adulti.", 36, true),
  // 68-83: missioni del livello 2, due per area.
  nuova("LIMITI ORARI CONCORDATI", "La stessa ora per tutti", "Scegliamo un’ora in cui, ogni giorno, nessuno in casa usa gli schermi.", 44),
  nuova("LIMITI ORARI CONCORDATI", "Rivediamo le nostre regole", "Rileggiamo orari e zone senza schermi: teniamo ciò che funziona e cambiamo ciò che non serve.", 46, true),
  nuova("SPEGNIMENTO SERALE", "Stessa ora, stesso sonno", "Andiamo a letto e ci svegliamo alla stessa ora, con al massimo mezz’ora di differenza.", 47),
  nuova("NIENTE DEVICE IN CAMERA", "La camera del buon sonno", "Prepariamo la camera per dormire meglio: buia, silenziosa e senza dispositivi.", 14, true),
  nuova("STOP SE C'È NERVOSISMO", "Mi gestisco da solo", "I ragazzi iniziano e finiscono di giocare nel tempo concordato, senza che un adulto lo ricordi.", 51),
  nuova("CO-VIEWING OBBLIGATORIO", "Il torneo di famiglia", "Organizziamo un torneo con un videogioco e un gioco da tavolo, adulti compresi.", 52, true),
  nuova("STUDIO SENZA DISTRAZIONI", "Una cosa alla volta", "Durante lo studio facciamo una sola attività, senza chat né video in sottofondo.", 53),
  nuova("STUDIO SENZA DISTRAZIONI", "Il mio metodo", "I ragazzi spiegano come studiano meglio e scelgono con gli adulti due abitudini da tenere.", 55, true),
  nuova("NO CYBERBULLISMO / GENTILEZZA", "Una parola gentile", "Ogni giorno mandiamo un messaggio gentile o diciamo qualcosa di bello a qualcuno.", 56),
  nuova("NO CYBERBULLISMO / GENTILEZZA", "Il piano se qualcosa va storto", "Decidiamo cosa fare se qualcuno viene preso in giro online: non rispondere, salvare le prove, chiamare un adulto.", 57, true),
  nuova("NIENTE SCREENSHOT SENZA PERMESSO", "Mi fermo e controllo", "Prima di condividere foto o dati controlliamo chi li vedrà e se tutti sono d’accordo.", 61),
  nuova("CURA DEL DISPOSITIVO", "Il controllo digitale di casa", "Controlliamo aggiornamenti, password, permessi e filtri di tutti i dispositivi.", 59, true),
  nuova("TEMPO PER I PASSATEMPI", "Oggi scelgo io", "Ogni giorno, a turno, qualcuno sceglie un’attività senza schermi da fare insieme.", 64),
  nuova("USCITA REALE/SETTIMANA", "Un’altra famiglia a bordo", "Invitiamo un’altra famiglia per un pomeriggio senza schermi e raccontiamo cosa abbiamo imparato.", 63, true),
  nuova("CREIAMO QUALCOSA INSIEME", "Creo più di quanto guardo", "Usiamo una parte del tempo online per creare o imparare qualcosa, non solo per guardare.", 66),
  nuova("INSEGNA QUALCOSA AI GENITORI", "Aiutante digitale", "I ragazzi aiutano un nonno, un vicino o un amico con qualcosa di digitale.", 67, true),
  // 84-85: dalla guida ai genitori (privacy: sharenting; cyberbullismo: il ruolo del difensore).
  nuova("NIENTE SCREENSHOT SENZA PERMESSO", "Prima di pubblicare, chiediamo", "Noi adulti rivediamo con i figli le loro foto che abbiamo pubblicato: togliamo quelle che non vogliono e d’ora in poi chiediamo prima.", -1, true),
  nuova("NO CYBERBULLISMO / GENTILEZZA", "Dalla parte di chi viene preso in giro", "Parliamo di cosa fare se online qualcuno viene preso in giro: niente like, niente inoltri, un messaggio in privato a chi la subisce e un adulto avvisato.", -1, true),
];
export const temi = [...classiche, ...estensioni, ...successive];
export const numeroMissioni = temi.length;

/**
 * Testo della missione secondo la classe: [primaria, medie]. Prima proposta, da rivedere con la scuola.
 * Riferimenti: dotazioni D1-D4 del foglio core (Raccomandazioni di Milano), schede «Contenuti» e Tisseron.
 * Frasi brevi: se in famiglia ci sono entrambe le fasce, sul foglio compaiono tutte e due.
 */
export const perClasse: Record<number,[string,string]> = {
  3: ['Compiti in una stanza comune, con telefoni e tablet altrove.', 'Durante i compiti il telefono resta in un’altra stanza: anche spento distrae.'],
  13: ['Controlliamo che filtri e blocchi funzionino sui dispositivi di casa.', 'Controlliamo insieme i filtri e che la SIM sia intestata al figlio.'],
  15: ['Facciamo l’elenco degli account dei giochi: li gestisce un adulto.', 'Decidiamo insieme quando un adulto può vedere gli account. Mai di nascosto.'],
  17: ['Un’app nuova la installa un adulto, dopo averla guardata insieme.', 'Chi vuole un’app nuova spiega a cosa serve, poi si decide insieme.'],
  23: ['Guardiamo insieme chi vede il profilo di un adulto.', 'Controlliamo chi vede i nostri profili in giochi e chat.'],
  27: ['Se scrive qualcuno che non conosciamo, chiamiamo subito un adulto.', 'A uno sconosciuto non rispondiamo e non mandiamo foto: lo diciamo a un adulto.'],
  32: ['Spegniamo le notifiche di giochi e video sui dispositivi di casa.', 'Scegliamo insieme quali notifiche tenere e spegniamo le altre.'],
  57: ['Decidiamo tre regole per scrivere agli amici dal telefono di un adulto.', 'Scriviamo tre regole per le chat: cosa non si manda, quando si esce, a chi si chiede aiuto.'],
  59: ['Un adulto crea password lunghe e diverse e le conserva.', 'Creiamo password lunghe e diverse e attiviamo la verifica in due passaggi.'],
  72: ['Un adulto avvisa dieci minuti prima, poi i ragazzi spengono da soli.', 'I ragazzi iniziano e finiscono nel tempo deciso, senza che nessuno lo ricordi.'],
};

/** «Da sapere»: una frase per missione, presa dalle schede della guida ai genitori (cartelle Drive della Comunità). */
const daiSocial = 'La nostra indicazione: social dai 14 anni. È anche l’età in cui la legge italiana permette di iscriversi da soli.';
const schermiSera = 'La luce degli schermi la sera può ritardare il sonno.';
const ascolto = 'Chi teme di perdere il telefono tende a nascondere i problemi. Prima ascoltate, poi decidete insieme.';
const telefonoVicino = 'La sola presenza del telefono, anche spento, toglie attenzione allo studio.';
const difensori = 'Il bullismo diminuisce quando in un gruppo aumentano i ragazzi che difendono chi viene colpito.';
export const daSapere: Record<number,string> = {
  1: schermiSera, 14: schermiSera, 47: schermiSera, 3: telefonoVicino, 54: telefonoVicino, 5: ascolto,
  58: 'Invece di «quante ore sei stato online?» provate con «hai visto qualcosa che ti ha turbato?».',
  2: 'Smettere è difficile anche perché molte app e molti giochi sono progettati per trattenerci.',
  13: 'I filtri aiutano, ma non sono infallibili: funzionano insieme al dialogo.',
  15: daiSocial, 23: daiSocial,
  17: 'I pediatri italiani (SIP) consigliano di aspettare almeno i 13 anni per lo smartphone personale.',
  32: 'Dopo ogni interruzione serve tempo per ritrovare la concentrazione.',
  49: 'È la quantità di movimento che l’OMS raccomanda ogni giorno dai 5 ai 17 anni.',
  84: 'Una foto pubblicata oggi può restare visibile per anni.', 26: difensori, 85: difensori,
};

/** Missioni che si svolgono una volta sola. Il tipo di una missione non cambia mai: decide come si legge il foglio. */
export const unaTantum = new Set([6, 7, 11, 13, 14, 15, 16, 18, 21, 23, 28, 30, 32, 33, 38,
  ...successive.flatMap((m,k) => m.una ? [39+k] : [])]);
/** Missione una tantum completata → missione ricorrente che ne nasce. */
export const generate: Record<number,number> = {14:39, 7:40, 6:41, 11:42, 32:43};
/** Missione da cui parte un’altra; -1 se non ce n’è una. */
export const parteDa = (id:number): number => { const t = temi[id]; return 'dopo' in t ? Math.max(-1,Number(t.dopo)) : -1; };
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
export const areeDaCategoria: Record<string,number[]> = {
  'dipendenza':[0,2], 'cyberbullismo':[4], 'isolamento':[6,4], 'privacy':[5],
  'contenuti-inappropriati':[5], 'salute-mentale':[1], 'salute-fisica':[1], 'impatto-cognitivo':[3,7]
};
/** `proposte` è l’elenco di partenza (livello 0); `avanti` le missioni che si aggiungono ai livelli 1 e 2. */
export const aree = [
  { titolo:"Tempo e schermi", cerca:/orar|temp[oia]|stacca|spegn|scherm|limit|dipenden|tropp|cellulare|tablet/, proposte:[7, 16, 6, 8, 29, 2], simbolo:icone[0] },
  { titolo:"Sonno e benessere", cerca:/dorm|nott|sonno|lett[o]|sera|sveglia|occhi|movimento|stanc|umore|ansia/, proposte:[1, 14, 22, 24, 10, 29], simbolo:icone[1] },
  { titolo:"Videogiochi e acquisti", cerca:/gioch|gioc[oa]|gaming|playstation|xbox|litig|rabbia|console|fortnite|acquist|spes|soldi|roblox/, proposte:[2, 11, 21, 17, 34, 7], simbolo:icone[2] },
  { titolo:"Studio e concentrazione", cerca:/studi|compit|scuol|concentr|distraz|notific|attenzione/, proposte:[3, 25, 32, 24, 6], simbolo:icone[3] },
  { titolo:"Social e relazioni", cerca:/social|chat|parl|messagg|tiktok|instagram|insult|esclus|comment/, proposte:[5, 26, 20, 27, 23, 29, 85], simbolo:icone[4] },
  { titolo:"Sicurezza e privacy", cerca:/privacy|foto|sconosciut|sicurezz|password|filt[r]|protez|profil|account|primo telefono|smartphone|internet|inappropriat/, proposte:[18, 13, 15, 27, 17, 30, 20, 23, 11, 84], simbolo:icone[5] },
  { titolo:"Tempo insieme in famiglia", cerca:/cen[ae]|pranz|tavol|past[oi]|colazione|insieme|uscir|uscit|amic|sol[oa]|sport|aperto|passeg|noia|genitor|famigl/, proposte:[0, 4, 9, 19, 8, 10, 34, 12], simbolo:icone[6] },
  { titolo:"Autonomia e competenze", cerca:/notizi|fake|fonti|crea|autonom|impar|video|online|rete|contenut|competenz|applicaz/, proposte:[35, 36, 31, 37, 38, 12, 28, 33], simbolo:icone[7] },
].map((a,i) => ({...a, avanti:[[0,1,2].map(k => 44+i*3+k), [0,1].map(k => 68+i*2+k)]}));

/**
 * Un'isola per area: la barca arriva all'isola dell'area più presente tra le missioni
 * della settimana. Ogni isola regala due oggetti legati al tema (indici di `regaliBarca`).
 */
export const isole = [
  { nome:'Isola delle Clessidre', regali:[5, 8] },
  { nome:'Baia del Sonno', regali:[2, 9] },
  { nome:'Porto dei Giochi', regali:[1, 10] },
  { nome:'Isola dei Libri', regali:[4, 11] },
  { nome:'Baia dei Delfini', regali:[0, 12] },
  { nome:'Isola della Nebbia', regali:[6, 13] },
  { nome:'Isola dei Falò', regali:[3, 14] },
  { nome:'Faro delle Scoperte', regali:[7, 15] },
];
/** Tutte le missioni di un’area, comprese quelle dei livelli successivi e quelle generate. */
export const missioniArea = (a:number) => {
  const proprie = [...aree[a].proposte, ...aree[a].avanti.flat()];
  return [...proprie, ...proprie.flatMap(id => id in generate ? [generate[id]] : [])];
};
/** Area principale di una missione: la prima area che la contiene. */
export const areaDi = (id:number) => Math.max(0, aree.findIndex((_,a) => missioniArea(a).includes(id)));
