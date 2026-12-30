import { ruoliRagazzi } from './equipaggio';
import { arbitri, aree, generate, missioniArea, temi, unaTantum } from './missioni';

export * from './abitudini';

/** Regole del gioco: quando una missione è superata, come salgono le aree, come cresce l’equipaggio. */

/** Almeno questa parte delle missioni di un livello per passare al successivo. */
export const sogliaLivello = 0.7;
export const livelloMassimo = 3;
/** Quota di giorni per il mare calmo e per quello mosso; sotto è agitato e la missione non è superata. */
export const sogliaCalmo = 0.75;
export const sogliaMosso = 0.45;
export const giorniMinimi = Math.ceil(7*sogliaMosso);

export function statoMare(quota: number): 0 | 1 | 2 {
  return quota >= sogliaCalmo ? 0 : quota >= sogliaMosso ? 1 : 2;
}

/** Chi decide se la missione è superata: i ragazzi; se non ce ne sono, tutti i partecipanti. */
export function decisivi(ruoli: number[] | undefined): number[] {
  const tutti = (ruoli ?? [0]).map((_,p) => p);
  const ragazzi = tutti.filter(p => ruoliRagazzi.includes(ruoli?.[p] ?? -1));
  return ragazzi.length ? ragazzi : tutti;
}

/**
 * Quota della missione, da 0 a 1. `giorni` contiene i giorni segnati da ogni persona.
 * Conta il ragazzo che ne ha segnati meno: se uno non ce la fa, la missione non è superata.
 */
export function quotaMissioneCasa(id: number, giorni: number[], ruoli?: number[]): number {
  if (unaTantum.has(id)) return giorni.some(g => g > 0) ? 1 : 0;
  return Math.min(...decisivi(ruoli).map(p => giorni[p]))/7;
}
export const superata = (id: number, giorni: number[], ruoli?: number[]) => statoMare(quotaMissioneCasa(id,giorni,ruoli)) < 2;

const elenco = (nomi: string[]) => nomi.length < 2 ? nomi.join('') : nomi.slice(0,-1).join(', ')+' e '+nomi.at(-1);

/** Spiega in parole semplici perché la missione è, o non è, superata. */
export function motivoMissione(id: number, giorni: number[], ruoli: number[] | undefined, nomi: string[], responsabile = -1): string {
  const ok = superata(id,giorni,ruoli);
  if (unaTantum.has(id)) {
    const chi = nomi[responsabile];
    if (ok) return chi ? `Fatta! Se n’è occupato: ${chi}.` : 'Fatta, una volta per tutte!';
    return chi ? `Non è ancora stata fatta. Se ne occupa: ${chi}. Può servire una mano?`
      : 'Non è ancora stata fatta: nessuno aveva detto «Lo faccio io». Scegliete chi se ne occupa.';
  }
  const pochi = giorni.flatMap((g,p) => g < giorniMinimi ? [p] : []);
  const conta = decisivi(ruoli);
  if (arbitri.has(id) && conta.length < giorni.length) {
    const arbitro = `Giorni segnati dagli arbitri: ${elenco(conta.map(p => `${nomi[p]} (${giorni[p]} su 7)`))}.`;
    return ok ? `Superata! Gli adulti ce l’hanno fatta. ${arbitro}`
      : `Questa volta tocca agli adulti riprovarci. ${arbitro} Ne servono almeno ${giorniMinimi}.`;
  }
  const dettaglio = (persone: number[]) => elenco(persone.map(p => `${nomi[p]} (${giorni[p]} su 7)`));
  if (!ok) {
    const mancano = pochi.filter(p => conta.includes(p));
    if (pochi.length === giorni.length && giorni.length > 1) {
      return `L’intera famiglia ha segnato pochi giorni: ${dettaglio(pochi)}. Ne servono almeno ${giorniMinimi} a testa.`;
    }
    return `Non superata perché ${mancano.length === 1 ? 'ha segnato pochi giorni' : 'hanno segnato pochi giorni'}: ${dettaglio(mancano)}. Ne servono almeno ${giorniMinimi} a testa.`;
  }
  if (pochi.length) return `Superata! La prossima volta può fare qualche giorno in più: ${dettaglio(pochi)}.`;
  return 'Superata da tutti!';
}

/** Missioni ricorrenti nate da quelle una tantum già completate. */
export const nate = (fatte: number[]) => fatte.flatMap(id => id in generate ? [generate[id]] : []);

/** Missioni che contano per salire dal livello indicato al successivo. */
export function missioniLivello(area: number, livello: number, fatte: number[]): number[] {
  if (livello <= 0) return aree[area].proposte;
  const nuove = aree[area].avanti[livello-1] ?? [];
  // Le missioni nate da ciò che si è fatto al livello 0 contano per il livello 1.
  const figlie = livello === 1 ? nate(fatte).filter(id => missioniArea(area).includes(id)) : [];
  return [...figlie,...nuove];
}

export interface Avanzamento {
  livello: number;
  /** Missioni a posto: quelle superate e quelle che la famiglia faceva già. */
  fatte: number;
  /** Quante di queste la famiglia le faceva già. */
  vostre: number;
  servono: number;
  totale: number;
  pronta: boolean;
  /** Basterebbe quello che fate già, ma per la medaglia serve almeno una missione fatta insieme. */
  mancaUna: boolean;
  /** Parte del cammino verso il livello successivo, da 0 a 100. */
  percento: number;
  /** La parte di quel cammino che la famiglia faceva già. */
  percentoVostre: number;
}
/**
 * `gia`: cose che la famiglia faceva già. Non si propongono, ma fanno avanzare l'area. Da sole non bastano per la
 * medaglia, a meno che nell'area non resti più niente da provare.
 */
export function avanzamento(area: number, livello: number, fatte: number[], gia: number[] = []): Avanzamento {
  if (livello >= livelloMassimo) {
    return {livello,fatte:0,vostre:0,servono:0,totale:0,pronta:false,mancaUna:false,percento:100,percentoVostre:0};
  }
  const missioni = missioniLivello(area,livello,pronteDa(fatte,gia));
  const superate = missioni.filter(id => fatte.includes(id)).length;
  const vostre = missioni.filter(id => gia.includes(id) && !fatte.includes(id)).length;
  const n = superate+vostre;
  // Il margine evita che 0,7 × 10 diventi 7,000000001.
  const servono = Math.ceil(missioni.length*sogliaLivello - 1e-9);
  const pronta = n >= servono && (superate > 0 || n === missioni.length);
  const mancaUna = n >= servono && !pronta;
  const parte = (k: number) => Math.min(mancaUna ? 90 : 100,Math.round(100*k/servono));
  return {livello,fatte:n,vostre,servono,totale:missioni.length,pronta,mancaUna,percento:parte(n),percentoVostre:parte(vostre)};
}

/**
 * Una tantum da cui nasce una missione di ogni giorno. Per queste due la voce «lo fate già» descrive proprio
 * l'abitudine quotidiana (telefoni fuori dalle camere, giochi adatti): riproporla sarebbe chiedere una cosa già fatta.
 */
const abitudineCompresa = [14, 11];
const pronteDa = (fatte: number[], gia: number[]) => [...fatte,...gia.filter(id => !abitudineCompresa.includes(id))];

/** Missioni da proporre per un’area: prima le nate e le nuove del livello, poi quelle rimaste dai livelli precedenti. */
export function proposteArea(area: number, livello: number, fatte: number[], gia: number[] = []): number[] {
  // Se l’orario deciso insieme c’era già, nasce comunque la missione che controlla se regge.
  const pronte = pronteDa(fatte,gia);
  const figlie = nate(pronte).filter(id => missioniArea(area).includes(id));
  const livelli = Array.from({length:Math.min(livello,livelloMassimo-1)+1},(_,k) => k).reverse()
    .flatMap(k => missioniLivello(area,k,pronte));
  const tutte = [...new Set([...figlie.filter(id => !fatte.includes(id)),...livelli,...figlie])];
  return tutte.filter(id => fatte.includes(id) ? !unaTantum.has(id) : !gia.includes(id));
}

/** Aggiunge alle missioni svolte quelle superate in una settimana (`conteggi`: missione × persona). */
export function aggiungiFatte(fatte: number[], settimana: {temi:number[]; conteggi:number[]}, ruoli?: number[]): number[] {
  const n = ruoli?.length ?? 1;
  const nuove = settimana.temi.filter((id,i) => superata(id,settimana.conteggi.slice(i*n,(i+1)*n),ruoli));
  return [...new Set([...fatte,...nuove])].sort((a,b) => a-b);
}

/**
 * Chi ha rispettato gli impegni della settimana: il suo avatar migliora.
 * Dove i ragazzi fanno gli arbitri non si contano i loro cerchi: non devono rimetterci se sono gli adulti a non farcela.
 */
export function haRispettato(p: number, settimana: {temi:number[]; conteggi:number[]}, persone: number, responsabili: Record<number,number> = {}, ruoli?: number[]): boolean {
  const righe = settimana.temi.map((id,i) => ({id,giorni:settimana.conteggi.slice(i*persone,(i+1)*persone)}));
  const arbitro = ruoliRagazzi.includes(ruoli?.[p] ?? -1);
  const ricorrenti = righe.filter(r => !unaTantum.has(r.id) && !(arbitro && arbitri.has(r.id)));
  if (!ricorrenti.length && arbitro && righe.some(r => arbitri.has(r.id) && r.giorni.some(g => g > 0))) return true;
  if (ricorrenti.length) return ricorrenti.reduce((t,r) => t+r.giorni[p],0) >= sogliaMosso*7*ricorrenti.length;
  return righe.some(r => r.giorni.some(g => g > 0) && (responsabili[r.id] ?? p) === p);
}

export const titolo = (id: number) => temi[id].missione;

/** Pezzi della barca, uno per ogni passaggio di livello di un'area, nell'ordine in cui si montano. */
export const miglioramentiBarca = ['uno scafo rinforzato', 'un secondo albero', 'la cabina di coperta', 'il bompresso con il fiocco',
  'un terzo albero', 'il ponte di poppa', 'la polena dorata', 'lo scafo da grande veliero'];
/** Pezzo vinto con il passaggio di livello numero `n` (a partire da 1). */
export const pezzoBarca = (n: number) => miglioramentiBarca[n-1] ?? 'una nuova stella sulla fiancata';
