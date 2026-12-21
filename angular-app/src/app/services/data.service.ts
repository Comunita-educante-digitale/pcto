import { Injectable } from '@angular/core';
import { MotoreRicerca, normalizeText as normalizeTextAvanzata } from './ricerca-avanzata';
import type { RottaCore } from '../rotta/core';

export interface Categoria {
  id: string;
  nome: string;
  descrizione: string;
  link: string;
  categoria: string;
  slug: string;
}

export interface Keyword {
  preoccupazione: string;
  categorie: string[];
}

export interface Regola {
  nome: string;
  descrizione: string;
  icona: string;
  categorie: string[];
  raccomandazione: string;
  linkRaccomandazione: string;
  attivita: unknown[];
}

export interface Attivita {
  nome: string;
  descrizione: string;
  eta: string;
  durata: string;
  frequenza: string;
  approccio: string;
  regola: string;
}

export interface Raccomandazione {
  nome: string;
  descrizione: string;
  link: string;
  numero?: number;
}

export interface DomandaTest {
  id?: number;
  domanda: string;
  categoria: string;
  se_si: string;
  se_no: string;
}

export interface RecapitoPubblico {
  tipo: string;
  nome: string;
  telefono: string;
  note: string;
}

export interface AppData {
  contattiLocali?: RecapitoPubblico[];
  categories: Record<string, Categoria>;
  keywords: Keyword[];
  testQuestions: DomandaTest[];
  rules: Record<string, Regola>;
  activities: Record<string, Attivita>;
  recommendations: Record<string, Raccomandazione>;
}

export interface RisultatoRicerca {
  id: string;
  nome: string;
  descrizione: string;
}

const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycby8sbnSgjsMjMordElsny_cHxe9ZcO_8h4WNGFAJlLMuwWpU-nb-9LaaB9HBfJ138AA/exec';
const CACHE_TTL_MS = 5 * 60 * 1000;

export function normalizeText(value: unknown): string {
  return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function slugify(value: unknown): string {
  return normalizeText(value).replace(/\s+/g, '-');
}

function getObjectEntries(value: unknown): [string, unknown][] {
  if (value && typeof value === 'object' && !Array.isArray(value)) return Object.entries(value);
  return [];
}

function getArrayRows(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) return value.filter(item => typeof item === 'object' && item !== null);
  return [];
}

function mapRemoteData(payload: Record<string, unknown>): AppData {
  const categoriesRaw = payload['categorie'] || payload['CATEGORIE di rischio'] || {};
  const keywordRaw = payload['keywords'] || payload['KEYWORDS'] || {};
  const testRaw = payload['test_iniziale'] || [];
  const rulesRaw = payload['regole'] || {};
  const activitiesRaw = payload['attivita'] || payload['ATTIVITA'] || {};
  const recommendationsRaw = payload['raccomandazioni'] || payload['RACCOMANDAZIONI'] || {};

  const categories: Record<string, Categoria> = {};
  const categoryLookup = new Map<string, string>();

  getObjectEntries(categoriesRaw).forEach(([key, value]) => {
    const row: any = typeof value === 'object' && value !== null ? value : {};
    const categoryName = row.categoria || row.titolo || key;
    const categoryId = String(row.id ?? slugify(key));
    const entry: Categoria = {
      id: categoryId,
      nome: row.titolo || row.categoria || row.nome || categoryName,
      descrizione: row['info in breve'] || row['info breve'] || row.descrizione || '',
      link: row['link del doc'] || row.link || '',
      categoria: row.categoria || categoryName,
      slug: slugify(categoryName)
    };
    categories[categoryId] = entry;
    categoryLookup.set(normalizeText(categoryName), categoryId);
    categoryLookup.set(normalizeText(entry.nome), categoryId);
    categoryLookup.set(normalizeText(entry.slug), categoryId);
  });

  const keywords: Keyword[] = [];
  if (Array.isArray(keywordRaw)) {
    keywordRaw.forEach((row: any) => {
      const preoccupazione = String(row.preoccupazione || '');
      const rawCategorie = String(row.categorie || '');
      const categorie = rawCategorie.includes(',')
        ? rawCategorie.split(',').map(e => e.trim()).filter(Boolean)
        : rawCategorie.split(/\s{2,}/).map(e => e.trim()).filter(Boolean);
      if (preoccupazione) keywords.push({ preoccupazione, categorie: categorie.length > 0 ? categorie : [rawCategorie.trim()] });
    });
  } else {
    getObjectEntries(keywordRaw).forEach(([categoryKey, value]) => {
      if (Array.isArray(value)) value.forEach(phrase => { if (phrase) keywords.push({ preoccupazione: String(phrase), categorie: [String(categoryKey)] }); });
      else if (typeof value === 'string' && value.trim()) keywords.push({ preoccupazione: value, categorie: [String(categoryKey)] });
    });
  }

  const recommendations: Record<string, Raccomandazione> = {};
  const recommendationRowsByName = new Map<string, any>();
  getObjectEntries(recommendationsRaw).forEach(([key, value]) => {
    const row: any = typeof value === 'object' && value !== null ? value : {};
    const name = row.Raccomandazioni || row.nome || key;
    if (name) {
      recommendationRowsByName.set(normalizeText(name), row);
      recommendations[name] = { nome: name, descrizione: row.descrizione || '', link: row['link raccomandazione'] || row.link || '' };
    }
  });

  const rules: Record<string, Regola> = {};
  getObjectEntries(rulesRaw).forEach(([ruleName, value]) => {
    const row: any = typeof value === 'object' && value !== null ? value : {};
    const matchedCategories = [row.categoria1, row.categoria2, row.categoria3, ...(Array.isArray(row.categorie) ? row.categorie : []), ...(Array.isArray(row.categorie_di_rischio) ? row.categorie_di_rischio : [])]
      .filter(Boolean).flatMap((v: unknown) => Array.isArray(v) ? v.map(String) : [String(v)])
      .map((v: string) => {
        const norm = normalizeText(v);
        return categoryLookup.get(norm) || Object.values(categories).find(c => normalizeText(c.categoria) === norm || normalizeText(c.nome) === norm || normalizeText(c.slug) === norm)?.id || '';
      })
      .filter(Boolean);
    const raccomandazione = row.raccomandazione || row['raccomandazione del comune di Milano'] || row['Raccomandazione del Comune di Milano'] || '';
    const matchingRec = recommendationRowsByName.get(normalizeText(raccomandazione));
    rules[ruleName] = {
      nome: ruleName,
      descrizione: row.descrizione || '',
      icona: row.immagine || row.icona || '📌',
      categorie: matchedCategories,
      raccomandazione,
      linkRaccomandazione: row.link || matchingRec?.link || matchingRec?.['link raccomandazione'] || '',
      attivita: Array.isArray(row.attivita) ? row.attivita : []
    };
  });

  const activities: Record<string, Attivita> = {};
  getObjectEntries(activitiesRaw).forEach(([activityName, value]) => {
    const row: any = typeof value === 'object' && value !== null ? value : {};
    const ruleName = row.regola || '';
    activities[`${ruleName}-${activityName}`] = {
      nome: activityName,
      descrizione: row.descrizione || '',
      eta: row.eta || row['età di riferimento'] || '',
      durata: row.durata || '',
      frequenza: row.frequenza || '',
      approccio: row.approccio || '',
      regola: ruleName
    };
  });

  const testQuestions: DomandaTest[] = getArrayRows(testRaw).map((row: any) => {
    const categoryName = row.categotia || row.categoria || row['categoria di rischio'] || '';
    const categoryId = Object.values(categories).find(c => normalizeText(c.categoria) === normalizeText(categoryName) || normalizeText(c.nome) === normalizeText(categoryName) || normalizeText(c.slug) === normalizeText(categoryName))?.id || slugify(categoryName);
    const id = Number(row.id);
    return { id: Number.isFinite(id) ? id : undefined, domanda: row.domande || row.domanda || '', categoria: categoryId, se_si: row['se SI'] || row['se SI '] || row.se_si || '', se_no: row['se NO'] || row['se NO '] || row.se_no || '' };
  });

  const contattiLocali = getArrayRows(payload['contatti'])
    .filter(r => r['ambito'] === 'locale' && r['nome'])
    .map(r => ({
      tipo: String(r['tipo']),
      nome: String(r['nome']),
      telefono: String(r['telefono'] || ''),
      note: [r['orari'], r['note']].filter(Boolean).join(' · '),
    }));
  return { categories, keywords, testQuestions, rules, activities, recommendations, contattiLocali };
}

/**
 * Risolve il nome-categoria così come compare nella colonna "categorie" del
 * foglio keywords (es. "dipendenza") nell'id interno della categoria
 * (data.categories[id]). Stessa logica di risoluzione già usata altrove nel
 * file in fase di import, riusata qui in fase di ricerca.
 */
function risolviCategoriaId(nomeCategoria: string, data: AppData): string {
  const norm = normalizeTextAvanzata(nomeCategoria);
  return Object.values(data.categories).find(
    c => normalizeTextAvanzata(c.categoria) === norm || normalizeTextAvanzata(c.nome) === norm || normalizeTextAvanzata(c.slug) === norm
  )?.id || '';
}

function findMatchingCategoriesForQuery(query: string, data: AppData, motore: MotoreRicerca): { id: string; punteggio: number }[] {
  const risultati = motore.cerca(query);
  const out: { id: string; punteggio: number }[] = [];
  const visti = new Set<string>();
  for (const r of risultati) {
    const id = risolviCategoriaId(r.categoria, data);
    if (id && !visti.has(id)) {
      visti.add(id);
      out.push({ id, punteggio: r.punteggio });
    }
  }
  return out;
}

/**
 * Applica il foglio core (Rotta Digitale) ai dati della comunità:
 * nomi ufficiali delle otto Raccomandazioni di Milano, regola→raccomandazione
 * rimappata, correzioni test→regola e riformulazioni delle regole di controllo.
 * Il foglio della comunità può aggiungere, non togliere: le regole sconosciute
 * al core restano come sono.
 */
export function applicaCore(data: AppData, core: RottaCore): AppData {
  const recommendations: Record<string, Raccomandazione> = {};
  const perNumero = new Map<number, Raccomandazione>();
  for (const r of core.raccomandazioni) {
    const voce: Raccomandazione = { nome: `${r.numero}. ${r.nome}`, descrizione: r.descrizione, link: r.link, numero: r.numero };
    recommendations[voce.nome] = voce;
    perNumero.set(r.numero, voce);
  }

  const rinomina = new Map<string, string>();
  for (const [vecchio, nuovo] of Object.entries(core.riformulazioni)) rinomina.set(vecchio, nuovo.titolo);
  const esclusi = new Set(Object.entries(core.riformulazioni).filter(([, r]) => r.escludi_dalle_proposte).map(([nome]) => nome));
  const nuovoNome = (nome: string) => rinomina.get(nome) || nome;

  const rules: Record<string, Regola> = {};
  for (const [nome, regola] of Object.entries(data.rules)) {
    if (esclusi.has(nome)) continue;
    const numero = core.regole_raccomandazione[nome];
    const racc = numero ? perNumero.get(numero) : undefined;
    const riformulata = core.riformulazioni[nome];
    rules[nuovoNome(nome)] = {
      ...regola,
      nome: nuovoNome(nome),
      descrizione: riformulata?.descrizione || regola.descrizione,
      raccomandazione: racc?.nome || regola.raccomandazione,
      linkRaccomandazione: racc?.link || regola.linkRaccomandazione,
    };
  }

  const correzioni = new Map(core.correzioni_test.map(c => [c.domanda_id, c]));
  const sistema = (nome: string) => (esclusi.has(nome) ? '' : nuovoNome(nome));
  const testQuestions = data.testQuestions.map(domanda => {
    const correzione = domanda.id !== undefined ? correzioni.get(domanda.id) : undefined;
    const copia = { ...domanda, se_si: sistema(domanda.se_si), se_no: sistema(domanda.se_no) };
    if (correzione) {
      if (normalizeText(domanda.se_no) === normalizeText(correzione.prima)) copia.se_no = sistema(correzione.regola);
      if (normalizeText(domanda.se_si) === normalizeText(correzione.prima)) copia.se_si = sistema(correzione.regola);
    }
    return copia;
  });

  const activities: Record<string, Attivita> = {};
  for (const [chiave, attivita] of Object.entries(data.activities)) {
    if (esclusi.has(attivita.regola)) continue;
    activities[chiave] = { ...attivita, regola: nuovoNome(attivita.regola) };
  }

  return { ...data, recommendations, rules, testQuestions, activities };
}

async function caricaCore(): Promise<RottaCore | null> {
  try {
    const risposta = await fetch(new URL('rotta-core.json', document.baseURI).toString(), { cache: 'no-cache' });
    return risposta.ok ? await risposta.json() : null;
  } catch {
    return null;
  }
}

const EMPTY_DATA: AppData = { categories: {}, keywords: [], testQuestions: [], rules: {}, activities: {}, recommendations: {} };

@Injectable({ providedIn: 'root' })
export class DataService {
  // Il motore va ricostruito solo quando cambia il set di keyword (dopo un
  // fetch riuscito), non a ogni ricerca: costruirlo costa ~2ms su ~900 righe,
  // ma farlo a ogni tasto premuto sarebbe comunque uno spreco inutile.
  private motore: MotoreRicerca | null = null;
  private motoreKeywords: Keyword[] | null = null;
  private appDataInit: Promise<void> | null = null;

  initializeAppData(): Promise<void> {
    if (!this.appDataInit) {
      this.appDataInit = this.getAppData().then(() => undefined);
    }
    return this.appDataInit;
  }

  private getMotore(data: AppData): MotoreRicerca {
    if (this.motore && this.motoreKeywords === data.keywords) return this.motore;
    this.motore = new MotoreRicerca(data.keywords);
    this.motoreKeywords = data.keywords;
    return this.motore;
  }

  private async fetchGoogleAppScript(url: string, timeoutMs: number): Promise<Record<string, unknown> | null> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort('timeout'), timeoutMs);
      const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: controller.signal });
      clearTimeout(timeoutId);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = await response.json();
      if (!payload || typeof payload !== 'object') throw new Error('Risposta vuota');
      return payload;
    } catch (e) {
      console.warn('[data.service] fetch fallito per', url, e);
      return null;
    }
  }

  private async caricaGoogleAppScriptData(): Promise<Record<string, unknown> | null> {
    // Il catalogo della copia è indipendente dal vecchio database, anche in caso di errore.
    for (let i = 0; i < 2; i++) {
      const payload = await this.fetchGoogleAppScript(GOOGLE_APPS_SCRIPT_URL, 15000);
      if (payload?.['categorie'] && payload['regole'] && payload['raccomandazioni'] &&
          Array.isArray(payload['test_iniziale']) && payload['test_iniziale'].length) {
        return payload;
      }
    }
    return null;
  }

  private catalogoInMemoria?: {data: AppData; timestamp: number};
  private inCorso?: Promise<{ data: AppData; source: 'cache' | 'google' | 'fallback' }>;
  getAppData(forceRefresh = false): Promise<{ data: AppData; source: 'cache' | 'google' | 'fallback' }> {
    const cached = this.catalogoInMemoria;
    if (!forceRefresh && cached && Date.now()-cached.timestamp < CACHE_TTL_MS) return Promise.resolve({data:cached.data,source:'cache'});
    // Una sola richiesta alla volta: ricerca, missioni e suggerimenti la condividono.
    this.inCorso ??= this.scaricaCatalogo().finally(() => this.inCorso = undefined);
    return this.inCorso;
  }

  private async scaricaCatalogo(): Promise<{ data: AppData; source: 'cache' | 'google' | 'fallback' }> {
    const cached = this.catalogoInMemoria;
    const [payload, core] = await Promise.all([this.caricaGoogleAppScriptData(), caricaCore()]);
    if (payload) {
      const comunita = mapRemoteData(payload);
      const data = core ? applicaCore(comunita, core) : comunita;
      this.catalogoInMemoria = {data, timestamp:Date.now()};
      return { data, source: 'google' };
    }
    if (cached) return { data:cached.data, source:'cache' };
    return { data: EMPTY_DATA, source: 'fallback' };
  }

  async getCategorie(): Promise<Record<string, Categoria>> {
    const { data } = await this.getAppData();
    return data.categories;
  }

  async getTestIniziale(): Promise<{ regole: Record<string, Regola>; test: DomandaTest[] }> {
    const { data } = await this.getAppData();
    return { regole: data.rules, test: data.testQuestions };
  }

  async getAttivita(): Promise<Record<string, Attivita>> {
    const { data } = await this.getAppData();
    return data.activities;
  }

  async getKeywords(): Promise<string[]> {
    const { data } = await this.getAppData();
    return Array.from(new Set(data.keywords.map(item => item.preoccupazione)));
  }

  /** Autocomplete tollerante a refusi e ordine delle parole diverso. */
  async suggerisciKeywords(parziale: string): Promise<string[]> {
    const { data } = await this.getAppData();
    return this.getMotore(data).suggerisci(parziale);
  }

  /** Tutte le categorie pertinenti per le frasi della famiglia, con le preoccupazioni simili del database. */
  async analizzaPreoccupazioni(queries: string[]): Promise<{id:string; nome:string; descrizione:string; link:string; frasi:string[]}[]> {
    const { data } = await this.getAppData();
    const motore = this.getMotore(data);
    const trovate = new Map<string,{punteggio:number; frasi:string[]}>();
    for (const query of queries) {
      for (const r of motore.cerca(query, 8)) {
        const id = risolviCategoriaId(r.categoria, data);
        if (!id) continue;
        const voce = trovate.get(id) ?? {punteggio:0,frasi:[]};
        voce.punteggio += r.punteggio;
        for (const frase of r.frasiSimili) if (!voce.frasi.includes(frase)) voce.frasi.push(frase);
        trovate.set(id, voce);
      }
    }
    return [...trovate.entries()].sort((a,b) => b[1].punteggio-a[1].punteggio).map(([id,v]) => {
      const c = data.categories[id];
      return {id, nome:c?.nome || id, descrizione:c?.descrizione || '', link:c?.link || '', frasi:v.frasi.slice(0,4)};
    });
  }

  async searchCategories(queries: string[]): Promise<{ success: boolean; risultati: RisultatoRicerca[] }> {
    if (!queries || !Array.isArray(queries) || queries.length === 0) return { success: false, risultati: [] };
    const { data } = await this.getAppData();
    const motore = this.getMotore(data);
    // Se l'utente ha compilato più campi, sommiamo i punteggi: una categoria
    // toccata da due preoccupazioni diverse deve salire, non solo comparire.
    const punteggi = new Map<string, number>();
    for (const query of queries) {
      for (const m of findMatchingCategoriesForQuery(query, data, motore)) {
        punteggi.set(m.id, (punteggi.get(m.id) ?? 0) + m.punteggio);
      }
    }
    const risultati: RisultatoRicerca[] = Array.from(punteggi.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([categoryId]) => {
        const category = data.categories[categoryId];
        return { id: categoryId, nome: category?.nome || categoryId, descrizione: category?.descrizione || '' };
      });
    return risultati.length > 0 ? { success: true, risultati } : { success: false, risultati: [] };
  }

  async filterRulesByCategories(selectedCategories: string[]): Promise<{ success: boolean; regole: string[] }> {
    if (!selectedCategories || !Array.isArray(selectedCategories)) return { success: false, regole: [] };
    const { data } = await this.getAppData();
    const regoleSelezionate: string[] = [];
    Object.entries(data.rules).forEach(([nome, dati]) => {
      const match = (dati.categorie || []).some(cat => selectedCategories.includes(cat));
      if (match) regoleSelezionate.push(nome);
    });
    return { success: true, regole: regoleSelezionate };
  }
}
