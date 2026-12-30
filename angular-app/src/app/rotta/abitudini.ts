import { AreaSegnale, RottaCore, valutaSegnali } from './core';
import { aree } from './missioni';

/**
 * «Cosa fate già?»: le abitudini della famiglia, una per missione. Quelle segnate non si propongono.
 * Mancano le missioni 39-43: nascono da una una tantum già a posto e servono a controllare che regga.
 */
export const abitudini: Record<number,string> = {
  0: 'Ceniamo senza telefoni, adulti compresi',
  1: 'Spegniamo gli schermi un’ora prima di dormire',
  2: 'Decidiamo prima quando finisce il gioco, e ci fermiamo',
  3: 'Durante i compiti il telefono sta in un’altra stanza',
  4: 'Ogni giorno passiamo un po’ di tempo insieme senza schermi',
  5: 'Parliamo spesso di quello che vediamo online',
  6: 'In casa c’è una zona dove gli schermi non entrano',
  7: 'Abbiamo orari per gli schermi, decisi insieme',
  8: 'Noi adulti mettiamo via il telefono quando siamo insieme',
  9: 'Usciamo spesso insieme all’aperto',
  10: 'Ogni giorno ci muoviamo o giochiamo senza schermi',
  11: 'Giochi e video sono adatti all’età (PEGI)',
  12: 'Guardiamo video o programmi insieme e ne parliamo',
  13: 'I filtri sono attivi e la SIM, se c’è, è intestata al ragazzo',
  14: 'Di notte telefoni e tablet restano in un posto comune, fuori dalle camere',
  15: 'Sappiamo quali account usano i ragazzi',
  16: 'Guardiamo insieme quanto tempo usiamo i dispositivi',
  17: 'Scegliamo insieme le app nuove, prima di installarle',
  18: 'Abbiamo controllato i permessi delle app',
  19: 'Quando arrivano amici si gioca senza schermi',
  20: 'Chiediamo il permesso prima di condividere una foto',
  21: 'Sappiamo quanto costano gli acquisti nei giochi',
  22: 'Ci alziamo con una sveglia, non con il telefono',
  23: 'Sappiamo chi può vedere i nostri profili',
  24: 'Facciamo pause regolari per riposare gli occhi',
  25: 'Prima finiamo i compiti, poi accendiamo gli schermi',
  26: 'Parliamo di come scrivere messaggi rispettosi',
  27: 'I ragazzi sanno cosa fare se scrive uno sconosciuto',
  28: 'Teniamo aggiornati i dispositivi',
  29: 'Ci sono momenti in cui i messaggi possono aspettare',
  30: 'Sappiamo da dove arrivano le app installate',
  31: 'Controlliamo chi ha scritto una notizia prima di crederci',
  32: 'Teniamo accese solo le notifiche che servono',
  33: 'Teniamo in ordine foto, file e app',
  34: 'I ragazzi ci mostrano i giochi e i video che amano',
  35: 'Usiamo Internet anche per creare o imparare qualcosa insieme',
  36: 'I ragazzi insegnano a noi adulti come funzionano app e giochi',
  37: 'Cerchiamo una seconda fonte prima di condividere',
  38: 'Abbiamo già organizzato online una gita o una ricetta insieme',
  44: 'Prima di accendere diciamo a cosa ci serve lo schermo',
  45: 'In viaggio lasciamo gli schermi in tasca',
  46: 'Abbiamo un obiettivo di tempo per le app',
  47: 'Ogni sera abbiamo un rito senza schermi',
  48: 'Al mattino gli schermi restano spenti fino all’uscita',
  49: 'Ci muoviamo almeno un’ora al giorno',
  50: 'Abbiamo regole scritte per gli acquisti nei giochi',
  51: 'Quando sale il nervosismo mettiamo in pausa',
  52: 'Un adulto ha provato i giochi preferiti dei ragazzi',
  53: 'Studiamo a tappe, con pause lontano dagli schermi',
  54: 'Prima dei compiti prepariamo la scrivania: solo ciò che serve',
  55: 'Abbiamo un calendario di carta con compiti e verifiche',
  56: 'Rileggiamo i messaggi prima di inviarli',
  57: 'Abbiamo regole nostre per le chat di gruppo',
  58: 'A fine giornata ci raccontiamo cosa abbiamo visto online',
  59: 'Usiamo password diverse e la verifica in due passaggi',
  60: 'Abbiamo spento la posizione nelle app che non la usano',
  61: 'Chiediamo in casa prima di aprire un link strano',
  62: 'Gli schermi sono spenti anche in un altro pasto, oltre alla cena',
  63: 'Abbiamo già passato mezza giornata senza schermi',
  64: 'Quando qualcuno ci parla mettiamo giù lo schermo',
  65: 'Ogni giorno verifichiamo insieme una notizia',
  66: 'Abbiamo già realizzato un progetto digitale',
  67: 'I ragazzi hanno già tenuto una lezione agli adulti',
  68: 'C’è un’ora al giorno in cui nessuno usa gli schermi',
  69: 'Abbiamo già rivisto insieme le nostre regole',
  70: 'Andiamo a letto e ci alziamo sempre alla stessa ora',
  71: 'La camera è pronta per dormire: buia, silenziosa e in ordine',
  72: 'I ragazzi smettono di giocare da soli, all’ora decisa',
  73: 'Abbiamo già fatto un torneo di famiglia',
  74: 'Durante lo studio niente chat né video in sottofondo',
  75: 'I ragazzi hanno un metodo di studio che funziona',
  76: 'Ogni giorno diciamo o scriviamo qualcosa di gentile',
  77: 'Sappiamo cosa fare se qualcuno viene preso in giro online',
  78: 'Prima di condividere controlliamo chi vedrà',
  79: 'Controlliamo insieme la sicurezza di tutti i dispositivi',
  80: 'Ogni giorno, a turno, uno sceglie un’attività senza schermi',
  81: 'Abbiamo già invitato un’altra famiglia senza schermi',
  82: 'Prima di guardare video, ognuno crea o impara qualcosa per conto suo',
  83: 'I ragazzi aiutano altri con le cose digitali',
  84: 'Noi adulti chiediamo ai figli prima di pubblicare loro foto',
  85: 'I ragazzi sanno come aiutare chi viene preso in giro online',
  86: 'Computer e tablet si usano nelle stanze comuni, con un adulto vicino',
  87: 'I ragazzi non hanno uno smartphone con Internet libero',
  88: 'Chi ha meno di 14 anni non ha account social',
};

/**
 * Questionario iniziale: le cose che non possono mancare in una casa, dalle Raccomandazioni di Milano (2024).
 * `punti` sono i numeri delle raccomandazioni; su sonno e pasti il documento rimanda alle società pediatriche.
 * Ogni voce è una missione: se c'è già non si propone, se manca diventa un consiglio.
 */
export interface Essenziale { id: number; perche: string; punti: string }
export const essenziali: { titolo: string; voci: Essenziale[] }[] = [
  { titolo: 'Sonno e orari', voci: [
    { id: 14, punti: '3 e 5', perche: 'Dormire bene viene prima di tutto, e gli schermi in camera tolgono sonno.' },
    { id: 1, punti: '3 e 5', perche: 'Spegnere un’ora prima aiuta ad addormentarsi.' },
    { id: 7, punti: '2 e 3', perche: 'Con un orario deciso prima si discute meno ogni sera.' },
  ] },
  { titolo: 'Telefono e Internet', voci: [
    { id: 86, punti: '4', perche: 'In una stanza comune è più facile accorgersi se qualcosa non va, e chiedere aiuto.' },
    { id: 87, punti: '4', perche: 'Fino alla fine delle medie uno smartphone con Internet libero è fortemente sconsigliato.' },
    { id: 13, punti: '2 e 3', perche: 'I filtri fermano molti contenuti non adatti, anche quando non siete lì.' },
  ] },
  { titolo: 'Età e privacy', voci: [
    { id: 88, punti: '3', perche: 'Sotto i 14 anni la legge non permette di iscriversi ai social da soli.' },
    { id: 11, punti: '3', perche: 'L’età consigliata dice subito se un gioco è adatto.' },
    { id: 84, punti: '1', perche: 'Il rispetto della privacy comincia dalle foto che pubblichiamo noi.' },
  ] },
  { titolo: 'Compiti e Internet', voci: [
    { id: 3, punti: '7', perche: 'Il telefono vicino distrae anche da spento, e i compiti durano di più.' },
    { id: 35, punti: '6', perche: 'Si impara a usare Internet creando qualcosa con un adulto, non guardando video da soli.' },
  ] },
  { titolo: 'Insieme', voci: [
    { id: 8, punti: '1', perche: 'I ragazzi imparano da quello che vedono fare agli adulti.' },
    { id: 0, punti: '1 e 5', perche: 'A tavola si parla: è il momento più facile per stare insieme.' },
    { id: 10, punti: '5', perche: 'Movimento e gioco dal vivo vengono prima degli schermi.' },
  ] },
];
export const vociEssenziali = essenziali.flatMap(g => g.voci);
/**
 * Da cosa cominciare: una cosa da sistemare una volta sola e un'abitudine di ogni giorno.
 * L'ordine è una prima proposta, da rivedere con il pediatra e con la scuola.
 */
const primaDaSistemare = [14, 88, 87, 13, 7, 11, 84];
const primaOgniGiorno = [1, 8, 0, 86, 3, 10, 35];
export function consigliate(gia: number[], fatte: number[]): Essenziale[] {
  const manca = (id: number) => !gia.includes(id) && !fatte.includes(id);
  const una = primaDaSistemare.find(manca);
  const giorno = primaOgniGiorno.filter(manca);
  // Telefoni fuori dalla camera e schermi spenti prima di dormire insieme sarebbero due volte lo stesso tema.
  const ogni = una === 14 ? giorno.find(id => id !== 1) ?? giorno[0] : giorno[0];
  return [una,ogni].flatMap(id => vociEssenziali.find(v => v.id === id) ?? []);
}

/** Missioni di cui chiedere «lo fate già?»: tutte quelle fino al livello raggiunto, o solo le nuove. */
export function abitudiniArea(area: number, livello: number, fatte: number[], soloNuove = false): number[] {
  const livelli = [aree[area].proposte, ...aree[area].avanti];
  const scelti = soloNuove ? livelli.slice(livello,livello+1) : livelli.slice(0,livello+1);
  return [...new Set(scelti.flat())].filter(id => id in abitudini && !fatte.includes(id));
}

/**
 * Domande sentinella: una o due per area (tre per i social), nell'ordine delle aree. Testi, soglie e messaggi stanno
 * nel foglio core (`rotta-core.json`) e sono ipotesi da validare con pediatri e psicologi.
 */
export const sentinelle: string[][] = [
  ['S1','S2'], ['S8','S7'], ['S1','S5'], ['S2','S8'], ['S3','S18','S5'], ['S5','S6'], ['S4'], ['S6','S21']
];
/** Domande del questionario dei genitori che sono anche segnali: il «Sì» è il segnale. */
const dalQuestionario: Record<string,string> = {
  T19: 'Usa lo smartphone o guarda la TV fino a tarda notte prima di dormire?',
  T23: 'Notate sbalzi d’umore, rabbia o forte stress quando chiedete di spegnere i dispositivi?',
  T31: 'Preferisce passare il tempo libero online da solo piuttosto che uscire con i coetanei?',
};
export interface Opzione { testo: string; valore: number }
export interface Sentinella {
  id: string;
  testo: string;
  /** Si è aperta dopo un «Sì». */
  seguito: boolean;
  opzioni: Opzione[];
  /** Area del foglio core (`segnali[].id`). */
  area: string;
}
/** Risposte: 1 = sì, 0 = no; per durata e frequenza, l'indice dell'opzione. Mai sul foglio né nel QR. */
export type Risposte = Record<string,number>;
const SINO: Opzione[] = [{testo:'Sì',valore:1},{testo:'No',valore:0}];
const scala = (opzioni: string[]): Opzione[] => opzioni.map((testo,valore) => ({testo,valore}));

/** Area di una domanda: quella scritta nel foglio core (il sonno, per esempio, conta anche per l'uso difficile). */
const areaSegnale = (core: RottaCore, id: string) => {
  const area = core.domande_segnale.find(d => d.id === id)?.area;
  return core.segnali.find(a => area ? a.id === area : a.segnali.includes(id));
};
const testoSegnale = (core: RottaCore, id: string) =>
  core.domande_segnale.find(d => d.id === id)?.testo ?? dalQuestionario[id];
/** Sottodomande comuni a tutta l'area: hanno un identificativo con il nome dell'area. */
export const durataDi = (area: string) => 'durata:'+area;
export const frequenzaDi = (area: string) => 'frequenza:'+area;
export const conseguenzeDi = (area: string) => 'conseguenze:'+area;
export const parlatoDi = (area: string) => 'parlato:'+area;
/** I segnali deboli si chiedono e finiscono nel promemoria, ma non contano. */
const segnaliArea = (a: AreaSegnale) => [...a.segnali,...(a.deboli ?? [])].filter(id => !id.startsWith('R-'));

/**
 * Domande da mostrare, raggruppate per area. Un «Sì» apre le altre domande dell'area e poi
 * da quanto tempo, quanto spesso e con quali conseguenze. Per le aree gravi si chiede da quanto
 * tempo e se ne ha parlato: il consiglio c'è comunque, le risposte servono al promemoria.
 * Una domanda con `apre` nel foglio core apre invece solo le sottodomande indicate lì.
 */
export function domandeSentinella(core: RottaCore, scelte: number[], risposte: Risposte): Sentinella[] {
  const base = [...new Set(scelte.flatMap(a => sentinelle[a]))].filter(id => testoSegnale(core,id) && areaSegnale(core,id));
  const gruppi = [...new Set(base.map(id => areaSegnale(core,id)!))];
  const piu = core.approfondimenti_adulti;
  return gruppi.flatMap(area => {
    const proprie = base.filter(id => areaSegnale(core,id) === area);
    const domande: Sentinella[] = proprie.map(id => ({id,testo:testoSegnale(core,id),seguito:false,opzioni:SINO,area:area.id}));
    const seguito = (id: string, testo: string, opzioni = SINO): Sentinella => ({id,testo,seguito:true,opzioni,area:area.id});
    const apre = (id: string) => core.domande_segnale.find(d => d.id === id)?.apre;
    const affermate = proprie.filter(id => risposte[id] === 1);
    const mirate = affermate.flatMap(id => apre(id) ?? []).filter(id => !base.includes(id));
    mirate.forEach(id => domande.push(seguito(id,testoSegnale(core,id))));
    // Le sottodomande comuni valgono per i «Sì» senza un seguito proprio, o quando il seguito è un segnale grave.
    const comuni = affermate.some(id => !apre(id))
      || (area.tipo === 'immediato' && mirate.some(id => risposte[id] === 1 && area.segnali.includes(id)));
    if (!comuni) return domande;
    if (area.tipo === 'cumulativo') {
      segnaliArea(area).filter(id => !base.includes(id) && testoSegnale(core,id))
        .forEach(id => domande.push(seguito(id,testoSegnale(core,id))));
      if (piu) {
        domande.push(seguito(durataDi(area.id),piu.durata.testo,scala(piu.durata.opzioni)));
        domande.push(seguito(frequenzaDi(area.id),piu.frequenza.testo,scala(piu.frequenza.opzioni)));
        domande.push(seguito(conseguenzeDi(area.id),piu.conseguenze.testo));
      }
    } else if (piu && area.livello !== 'chiamata') {
      domande.push(seguito(durataDi(area.id),piu.durata.testo,scala(piu.durata.opzioni)));
      domande.push(seguito(parlatoDi(area.id),piu.parlato.testo));
    }
    return domande;
  });
}

export interface EsitoAdulti {
  /** Aree per cui consigliamo di parlarne con qualcuno (il pediatra, o la Polizia Postale per i ricatti). */
  consiglio: AreaSegnale[];
  /** Aree con qualche «Sì», ma per ora senza consiglio: da tenere d'occhio. */
  osservare: AreaSegnale[];
}

/**
 * Mai un punteggio. Il consiglio nasce dai segnali gravi, dalla soglia dell'area oppure
 * da un segnale che dura da qualche settimana e succede quasi ogni giorno o pesa sulla vita di tutti i giorni.
 */
export function valutaSentinelle(core: RottaCore, domande: Sentinella[], risposte: Risposte): EsitoAdulti {
  const affermate = domande.filter(d => !d.id.includes(':') && risposte[d.id] === 1);
  const si = affermate.map(d => d.id);
  const scelte = new Set(valutaSegnali(core,si).aree.map(x => x.area.id));
  const toccate = core.segnali.filter(a => affermate.some(d => d.area === a.id));
  for (const a of toccate) {
    if (a.tipo !== 'cumulativo' || !si.some(id => a.segnali.includes(id))) continue;
    const dura = (risposte[durataDi(a.id)] ?? 0) >= 1;
    const pesa = risposte[frequenzaDi(a.id)] === 2 || risposte[conseguenzeDi(a.id)] === 1;
    if (dura && pesa) scelte.add(a.id);
  }
  return {consiglio:core.segnali.filter(a => scelte.has(a.id)),osservare:toccate.filter(a => !scelte.has(a.id))};
}

export const titoloArea = (core: RottaCore, area: AreaSegnale) => core.approfondimenti_adulti?.titoli[area.id] ?? area.area;

/** Promemoria per la visita: solo ciò che avete risposto, con le vostre parole, senza nomi. */
export function promemoriaPediatra(core: RottaCore, domande: Sentinella[], risposte: Risposte, consiglio: AreaSegnale[]) {
  return consiglio.map(area => ({
    titolo: titoloArea(core,area),
    righe: domande.filter(d => d.area === area.id && risposte[d.id] !== undefined
      && (d.opzioni !== SINO || risposte[d.id] === 1 || d.id.includes(':')))
      .map(d => ({domanda:d.testo,risposta:d.opzioni.find(o => o.valore === risposte[d.id])!.testo}))
  }));
}
