import { Injectable, signal } from '@angular/core';
import { Fascia } from './core';

/** Stato del mare: 0 calmo, 1 mosso, 2 agitato. Mai percentuali. */
export type Mare = 0 | 1 | 2;
export const NOMI_MARE = ['calmo', 'mosso', 'agitato'] as const;
export const GIORNI = ['L', 'M', 'M', 'G', 'V', 'S', 'D'] as const;
export const MAX_RIGHE = 4;
export const SETTIMANE_PER_ROTTA = 4;

export interface Membro {
  nome: string;
  ruolo: 'genitore' | 'figlio';
}

export interface Riga {
  id: string;
  regola: string;
  icona: string;
  descrizione: string;
  categoria: string;
  vale_per: 'tutti' | 'figli' | 'genitori';
}

export interface Settimana {
  numero: number;
  /** segni[rigaId][indiceMembro] = 7 giorni */
  segni: Record<string, boolean[][]>;
  salpata: Record<string, boolean>;
  mare?: Record<string, Mare>;
  consiglio?: { cambio?: { da: string; a: string }; nota?: string; capitano?: string };
  premio?: string;
  chiusa: boolean;
}

export interface Rotta {
  numero: number;
  destinazione: string;
  inizio: string;
  righe: Riga[];
  settimane: Settimana[];
  completata: boolean;
}

export interface StatoFamiglia {
  versione: 1;
  id: string;
  fascia: Fascia;
  equipaggio: Membro[];
  rotte: Rotta[];
  premi: string[];
  /** Aree con pilota a bordo: l'app smette di proporre nuove regole finché la famiglia non lo chiude. */
  pilotaABordo: string[];
  /** Aree con almeno un segnale cumulativo (servono alla regola della persistenza). */
  areeCumulative: string[];
  contattiLocali: { tipo: string; nome: string; telefono: string; note: string }[];
  mappaGenitori?: Record<string, Mare>;
}

const CHIAVE = 'pcto:semplice:avventura:v1';

function idCasuale(): string {
  const alfabeto = 'abcdefghjkmnpqrstuvwxyz23456789';
  const valori = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(valori, v => alfabeto[v % alfabeto.length]).join('');
}

export function settimanaVuota(numero: number, righe: Riga[], membri: number, controlli: string[]): Settimana {
  const segni: Settimana['segni'] = {};
  for (const riga of righe) segni[riga.id] = Array.from({ length: membri }, () => Array(7).fill(false));
  const salpata: Record<string, boolean> = {};
  for (const controllo of controlli) salpata[controllo] = false;
  return { numero, segni, salpata, chiusa: false };
}

/** Membri che segnano una riga: ognuno compila la propria riga, mai quella degli altri. */
export function membriDellaRiga(riga: Riga, equipaggio: Membro[]): number[] {
  return equipaggio
    .map((membro, indice) => ({ membro, indice }))
    .filter(({ membro }) => riga.vale_per === 'tutti' || (riga.vale_per === 'figli' ? membro.ruolo === 'figlio' : membro.ruolo === 'genitore'))
    .map(({ indice }) => indice);
}

/** Il mare della famiglia per una riga: quota di cerchi pieni, tradotta in tre stati. */
export function calcolaMare(settimana: Settimana, riga: Riga, equipaggio: Membro[]): Mare {
  const membri = membriDellaRiga(riga, equipaggio);
  const griglia = settimana.segni[riga.id] || [];
  let pieni = 0;
  let totale = 0;
  for (const indice of membri) {
    const giorni = griglia[indice] || [];
    for (let giorno = 0; giorno < 7; giorno++) {
      totale++;
      if (giorni[giorno]) pieni++;
    }
  }
  if (totale === 0) return 1;
  const quota = pieni / totale;
  return quota >= 0.75 ? 0 : quota >= 0.45 ? 1 : 2;
}

/** Regola dei tre consigli: aree con mare agitato per tre settimane chiuse di fila. */
export function areePersistenti(rotta: Rotta | undefined): string[] {
  if (!rotta) return [];
  const chiuse = rotta.settimane.filter(s => s.chiusa && s.mare);
  const aree = new Set<string>();
  for (const riga of rotta.righe) {
    const ultime = chiuse.slice(-3);
    if (ultime.length === 3 && ultime.every(s => s.mare?.[riga.id] === 2)) aree.add(riga.categoria);
  }
  return [...aree];
}

@Injectable({ providedIn: 'root' })
export class StatoFamigliaService {
  readonly stato = signal<StatoFamiglia | null>(this.leggi());

  private leggi(): StatoFamiglia | null {
    try {
      const grezzo = localStorage.getItem(CHIAVE);
      if (!grezzo) return null;
      const stato = JSON.parse(grezzo) as StatoFamiglia;
      return stato?.versione === 1 ? stato : null;
    } catch {
      return null;
    }
  }

  private salva(stato: StatoFamiglia | null): void {
    this.stato.set(stato);
    try {
      if (stato) localStorage.setItem(CHIAVE, JSON.stringify(stato));
      else localStorage.removeItem(CHIAVE);
    } catch {
      /* storage negato: lo stato resta in memoria per questa sessione */
    }
  }

  crea(fascia: Fascia, equipaggio: Membro[]): StatoFamiglia {
    const esistente = this.stato();
    const stato: StatoFamiglia = {
      versione: 1,
      id: esistente?.id || idCasuale(),
      fascia,
      equipaggio,
      rotte: esistente?.rotte || [],
      premi: esistente?.premi || [],
      pilotaABordo: esistente?.pilotaABordo || [],
      areeCumulative: esistente?.areeCumulative || [],
      contattiLocali: esistente?.contattiLocali || [],
      mappaGenitori: esistente?.mappaGenitori,
    };
    this.salva(stato);
    return stato;
  }

  aggiorna(modifica: (stato: StatoFamiglia) => void): void {
    const corrente = this.stato();
    if (!corrente) return;
    const copia: StatoFamiglia = JSON.parse(JSON.stringify(corrente));
    modifica(copia);
    this.salva(copia);
  }

  rottaCorrente(): Rotta | undefined {
    const rotte = this.stato()?.rotte || [];
    return rotte.length ? rotte[rotte.length - 1] : undefined;
  }

  settimanaCorrente(): Settimana | undefined {
    const rotta = this.rottaCorrente();
    if (!rotta) return undefined;
    return rotta.settimane.find(s => !s.chiusa) || rotta.settimane[rotta.settimane.length - 1];
  }

  /** Livello del timone: sale con le rotte completate (1 Mozzo, 2 Nostromo, 3 Capitano). */
  livello(): number {
    const completate = (this.stato()?.rotte || []).filter(r => r.completata).length;
    return Math.min(3, 1 + completate);
  }

  cancellaTutto(): void {
    this.salva(null);
  }
}
