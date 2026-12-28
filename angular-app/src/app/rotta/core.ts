import { Injectable } from '@angular/core';

/** Fascia d'età della rotta: 4ª-5ª primaria o 1ª-3ª media. */
export type Fascia = 'primaria' | 'medie';
export type Risposta = 'si' | 'no' | 'salta';

export interface RaccomandazioneCore {
  numero: number;
  nome: string;
  descrizione: string;
  link: string;
}

export interface Dotazione {
  id: string;
  nome: string;
  icona: string;
  fonti: number[];
  vale_per: 'figli' | 'genitori' | 'tutti';
  primaria: string;
  medie: string;
  perche_genitori: string;
  perche_ragazzi: string;
  controlli: string[];
  azione?: boolean;
  regole_db: string[];
}

export interface RegolaCore {
  nome: string;
  icona: string;
  descrizione: string;
  raccomandazione: number;
  dotazione?: string;
  fascia?: string;
}

export interface AreaSegnale {
  id: string;
  area: string;
  categoria: string;
  tipo: 'immediato' | 'cumulativo';
  soglia?: number;
  livello: 'pilota' | 'chiamata';
  destinatari: string[];
  segnali: string[];
  deboli?: string[];
  messaggio_famiglia: string;
  messaggio_ragazzo?: string;
  /** Cosa fare quando c'è un «Sì», ma non abbastanza per un consiglio. */
  messaggio_osservare?: string;
  evidenze?: string;
}

export interface DomandaSegnale {
  id: string;
  testo: string;
  area: string;
  sensibile?: boolean;
  /** Sottodomande che si aprono con un «Sì», al posto di quelle comuni all'area. */
  apre?: string[];
  /** Si chiede solo nel percorso delle missioni, non nel check dei genitori. */
  solo_missioni?: boolean;
}

export interface OpzioneRagazzi {
  testo: string;
  mare: 0 | 1 | 2;
  scoglio?: string;
  segnale?: string;
  salta?: boolean;
}

export interface DomandaRagazzi {
  id: string;
  testo: string;
  opzioni: OpzioneRagazzi[];
}

export interface Contatto {
  id: string;
  nome: string;
  telefono?: string;
  link?: string;
  note?: string;
  per_ragazzi?: boolean;
}

export interface Riformulazione {
  titolo: string;
  descrizione: string;
  escludi_dalle_proposte?: boolean;
}

export interface RottaCore {
  versione: string;
  stato: string;
  nota_core: string;
  raccomandazioni: RaccomandazioneCore[];
  regole_raccomandazione: Record<string, number>;
  correzioni_test: { domanda_id: number; regola: string; prima: string; motivo: string }[];
  riformulazioni: Record<string, Riformulazione>;
  risorse_categoria: Record<string, string>;
  dotazioni: Dotazione[];
  regole_nuove: RegolaCore[];
  carte_competenza: RegolaCore[];
  segnali: AreaSegnale[];
  domande_segnale: DomandaSegnale[];
  domande_test_segnale: Record<string, string>;
  parole_segnale: { area: string; parole: string[] }[];
  contatti_nazionali: Contatto[];
  contatti_locali_tipi: Contatto[];
  test_ragazzi: Record<Fascia, DomandaRagazzi[]>;
  premi: string[];
  livelli_timone: { livello: number; nome: string; descrizione: string }[];
  oltre_raccomandazioni: { titolo: string; testo: string };
  /** Sottodomande per gli adulti dopo un «Sì»: durata, frequenza, conseguenze. */
  approfondimenti_adulti?: ApprofondimentiAdulti;
}

export interface ApprofondimentiAdulti {
  nota: string;
  regola: string;
  /** Nome di ogni area in parole semplici: non deve sembrare una diagnosi. */
  titoli: Record<string, string>;
  durata: { testo: string; opzioni: string[] };
  frequenza: { testo: string; opzioni: string[] };
  conseguenze: { testo: string };
  parlato: { testo: string };
  domande_pediatra: string[];
  /** Indicazioni pratiche della guida, mostrate insieme al consiglio. */
  consigli?: string[];
  fonti?: string;
}

/** Esito della valutazione dei segnali: mai un punteggio, solo le aree e il livello. */
export interface EsitoSegnali {
  livello: 'nessuno' | 'pilota' | 'chiamata';
  aree: { area: AreaSegnale; notati: string[]; motivo: 'immediato' | 'cumulativo' | 'persistenza' }[];
}

function normalizza(testo: string): string {
  return testo.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

/**
 * Valuta i segnali notati (id come "S3", "T23", "R-bull").
 * - immediato: basta un segnale dell'area;
 * - cumulativo: servono almeno `soglia` segnali distinti dell'area;
 * - persistenza: aree indicate dal diario (tre consigli di bordo con mare agitato)
 *   contano solo se nell'area c'è già almeno un segnale cumulativo.
 * I segnali "deboli" (per esempio la domanda 33) non aprono mai il pilota da soli.
 */
export function valutaSegnali(core: RottaCore, notati: Iterable<string>, persistenti: Iterable<string> = []): EsitoSegnali {
  const insieme = new Set(notati);
  const aree: EsitoSegnali['aree'] = [];
  const persistentiSet = new Set(persistenti);
  for (const area of core.segnali) {
    const presenti = area.segnali.filter(id => insieme.has(id));
    if (area.tipo === 'immediato' && presenti.length > 0) {
      aree.push({ area, notati: presenti, motivo: 'immediato' });
    } else if (area.tipo === 'cumulativo' && presenti.length >= (area.soglia ?? 1)) {
      aree.push({ area, notati: presenti, motivo: 'cumulativo' });
    } else if (area.tipo === 'cumulativo' && presenti.length > 0 && persistentiSet.has(area.categoria)) {
      aree.push({ area, notati: presenti, motivo: 'persistenza' });
    }
  }
  const livello = aree.some(a => a.area.livello === 'chiamata') ? 'chiamata' : aree.length > 0 ? 'pilota' : 'nessuno';
  return { livello, aree };
}

/** Aree segnalate dalle parole della preoccupazione scritta (prima del test). */
export function cercaParoleSegnale(core: RottaCore, frasi: string[]): string[] {
  const testo = ' ' + frasi.map(normalizza).join(' ') + ' ';
  const aree = new Set<string>();
  for (const gruppo of core.parole_segnale) {
    if (gruppo.parole.some(parola => testo.includes(' ' + normalizza(parola) + ' ') || testo.includes(' ' + normalizza(parola)))) {
      aree.add(gruppo.area);
    }
  }
  return [...aree];
}

/** Testo leggibile di un segnale notato, con le parole della famiglia. */
export function descriviSegnale(core: RottaCore, id: string, domandeTest: { id?: number; domanda: string }[] = []): string {
  const nuova = core.domande_segnale.find(d => d.id === id);
  if (nuova) return nuova.testo;
  if (id.startsWith('T')) {
    const numero = Number(id.slice(1));
    const domanda = domandeTest.find(d => d.id === numero);
    if (domanda) return domanda.domanda;
  }
  if (id.startsWith('R-')) return 'Indicato da vostro figlio nella sua rotta';
  if (id.startsWith('P-')) return 'Dalle parole che avete scritto';
  return id;
}

@Injectable({ providedIn: 'root' })
export class RottaCoreService {
  private caricamento: Promise<RottaCore> | null = null;

  /** Carica il foglio core dall'endpoint fisso (stessa origine del sito). */
  carica(): Promise<RottaCore> {
    if (!this.caricamento) {
      const url = new URL('rotta-core.json', document.baseURI).toString();
      this.caricamento = fetch(url, { cache: 'no-cache' }).then(risposta => {
        if (!risposta.ok) throw new Error(`Foglio core non disponibile (HTTP ${risposta.status})`);
        return risposta.json() as Promise<RottaCore>;
      });
      this.caricamento.catch(() => (this.caricamento = null));
    }
    return this.caricamento;
  }
}
