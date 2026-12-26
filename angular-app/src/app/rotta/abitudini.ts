import { EsitoSegnali, RottaCore, valutaSegnali } from './core';
import { aree } from './missioni';

/**
 * «Cosa fate già?»: le abitudini della famiglia, una per missione. Quelle segnate non si propongono.
 * Mancano le missioni 39-43: nascono da una una tantum già a posto e servono a controllare che regga.
 */
export const abitudini: Record<number,string> = {
  0: 'Ceniamo senza telefoni, adulti compresi',
  1: 'Spegniamo gli schermi un’ora prima di dormire',
  2: 'Decidiamo prima quando finisce il gioco, e ci fermiamo',
  3: 'Durante i compiti le notifiche sono spente',
  4: 'Ogni giorno passiamo un po’ di tempo insieme senza schermi',
  5: 'Parliamo spesso di quello che vediamo online',
  6: 'In casa c’è una zona dove gli schermi non entrano',
  7: 'Abbiamo orari per gli schermi decisi insieme',
  8: 'Noi adulti mettiamo via il telefono quando siamo insieme',
  9: 'Ogni settimana usciamo insieme all’aperto',
  10: 'Facciamo sport o movimento in compagnia',
  11: 'Controlliamo l’età consigliata (PEGI) dei giochi',
  12: 'Guardiamo video o programmi insieme e ne parliamo',
  13: 'I filtri dei dispositivi sono attivi e controllati',
  14: 'I telefoni si caricano in un posto comune, fuori dalle camere',
  15: 'Sappiamo quali account usano i ragazzi',
  16: 'Guardiamo insieme quanto tempo usiamo i dispositivi',
  17: 'Scegliamo insieme le app nuove, prima di installarle',
  18: 'Abbiamo controllato i permessi delle app',
  19: 'Quando arrivano amici si gioca senza schermi',
  20: 'Chiediamo il permesso prima di condividere una foto',
  21: 'Sappiamo quanto costano gli acquisti nei giochi',
  22: 'Ci alziamo con una sveglia, non con il telefono',
  23: 'Sappiamo chi può vedere i nostri profili',
  24: 'Facciamo pause per riposare gli occhi',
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
  35: 'Ogni settimana creiamo qualcosa insieme: video, storie, presentazioni',
  36: 'I ragazzi insegnano a noi adulti come funzionano app e giochi',
  37: 'Cerchiamo una seconda fonte prima di condividere',
  38: 'Abbiamo già organizzato online una gita o una ricetta insieme',
  44: 'Prima di accendere diciamo a cosa ci serve lo schermo',
  45: 'In viaggio lasciamo gli schermi in tasca',
  46: 'Abbiamo un obiettivo di tempo per le app',
  47: 'Ogni sera abbiamo un rito senza schermi',
  48: 'Al mattino gli schermi restano spenti fino all’uscita',
  49: 'Ci muoviamo almeno mezz’ora al giorno',
  50: 'Abbiamo regole scritte per gli acquisti nei giochi',
  51: 'Quando sale il nervosismo mettiamo in pausa',
  52: 'Un adulto ha provato i giochi preferiti dei ragazzi',
  53: 'Studiamo a tappe, con pause lontano dagli schermi',
  54: 'Durante lo studio il telefono sta in un’altra stanza',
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
  71: 'La camera è buia, silenziosa e senza dispositivi',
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
  82: 'Online creiamo e impariamo, non guardiamo soltanto',
  83: 'I ragazzi aiutano altri con le cose digitali',
};

/** Missioni di cui chiedere «lo fate già?»: tutte quelle fino al livello raggiunto, o solo le nuove. */
export function abitudiniArea(area: number, livello: number, fatte: number[], soloNuove = false): number[] {
  const livelli = [aree[area].proposte, ...aree[area].avanti];
  const scelti = soloNuove ? livelli.slice(livello,livello+1) : livelli.slice(0,livello+1);
  return [...new Set(scelti.flat())].filter(id => id in abitudini && !fatte.includes(id));
}

/**
 * Domande sentinella: una o due per area, nell'ordine delle aree. Testi, soglie e messaggi stanno
 * nel foglio core (`rotta-core.json`) e sono ipotesi da validare con pediatri e psicologi.
 */
export const sentinelle: string[][] = [
  ['S1','S2'], ['S8','S7'], ['S1','S5'], ['S2','S8'], ['S3','S5'], ['S5','S6'], ['S4'], ['S6']
];
/** Approfondimenti presi dal questionario dei genitori: anche qui il «Sì» è il segnale. */
const approfondimenti: Record<string,string> = {
  T19: 'Usa lo smartphone o guarda la TV fino a tarda notte prima di dormire?',
  T23: 'Notate sbalzi d’umore, rabbia o forte stress quando chiedete di spegnere i dispositivi?',
  T31: 'Preferisce passare il tempo libero online da solo piuttosto che uscire con i coetanei?',
};
export interface Sentinella { id: string; testo: string; seguito: boolean }

/**
 * Domande da mostrare. Un «Sì» a un segnale che conta solo insieme ad altri apre gli altri
 * della stessa area; quelli gravi bastano da soli.
 */
export function domandeSentinella(core: RottaCore, scelte: number[], risposte: Record<string,boolean>): Sentinella[] {
  const testo = (id: string) => core.domande_segnale.find(d => d.id === id)?.testo ?? approfondimenti[id];
  const base = [...new Set(scelte.flatMap(a => sentinelle[a]))].filter(testo);
  const elenco: Sentinella[] = [];
  const aggiungi = (id: string, seguito: boolean) => {
    if (testo(id) && !elenco.some(d => d.id === id)) elenco.push({id,testo:testo(id),seguito});
  };
  for (const id of base) {
    aggiungi(id,false);
    const area = core.segnali.find(a => a.id === core.domande_segnale.find(d => d.id === id)?.area);
    if (!risposte[id] || area?.tipo !== 'cumulativo') continue;
    area.segnali.filter(s => !base.includes(s)).forEach(s => aggiungi(s,true));
  }
  return elenco;
}

/** Valuta solo le risposte alle domande visibili: mai un punteggio, solo se serve parlarne con qualcuno. */
export const valutaSentinelle = (core: RottaCore, domande: Sentinella[], risposte: Record<string,boolean>): EsitoSegnali =>
  valutaSegnali(core,domande.filter(d => risposte[d.id]).map(d => d.id));
