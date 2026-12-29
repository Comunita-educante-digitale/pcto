/**
 * L'equipaggio: ruolo in famiglia, aspetto dell'avatar e punti guadagnati.
 * Il nome e' facoltativo e lo sceglie la famiglia: resta sul foglio e nel suo QR, mai su un server.
 */
export interface Aspetto {
  pelle: number;
  stile: number;
  colore: number;
  maglia: number;
}
export interface AvatarFoglio extends Aspetto {
  /** Settimane in cui la persona ha rispettato gli impegni: l'avatar migliora. */
  punti: number;
  /** Ha segnalato di avere dormito poco: l'avatar ha le occhiaie fino alla settimana dopo. */
  stanco: boolean;
  /** Classe dei ragazzi: posizione in `classiScuola`; 0 o assente se non è stata indicata. */
  classe?: number;
  /** Nome o soprannome scelto dalla famiglia; senza, si usa il ruolo. */
  nome?: string;
}
export interface Marinaio extends AvatarFoglio {
  ruolo: number;
}

/** Ruoli dei ragazzi: Figlia, Figlio, Ragazza, Ragazzo (indici di `ruoliCasa`). */
export const ruoliRagazzi = [2, 3, 6, 7];
export const eRagazzo = (ruolo: number) => ruoliRagazzi.includes(ruolo);
/** La posizione finisce nel QR: si può solo aggiungere in fondo. `eta`: età più alta della classe. */
export const classiScuola = [
  { nome: '', eta: 0 },
  { nome: 'Più piccolo della 4ª primaria', eta: 9 },
  { nome: '4ª primaria', eta: 10 },
  { nome: '5ª primaria', eta: 11 },
  { nome: '1ª media', eta: 12 },
  { nome: '2ª media', eta: 13 },
  { nome: '3ª media', eta: 14 },
  { nome: 'Superiori', eta: 18 },
];
export type FasciaScuola = 'primaria' | 'medie';
const primaMedia = 4;
export const fasciaClasse = (classe: number): FasciaScuola => classe >= primaMedia ? 'medie' : 'primaria';
/** Fasce presenti in famiglia. I fogli vecchi hanno una sola indicazione per tutti (`medie`). */
export function fasceFamiglia(persone: Marinaio[], medie = false): FasciaScuola[] {
  const presenti = persone.filter(x => eRagazzo(x.ruolo)).map(x => x.classe ? fasciaClasse(x.classe) : medie ? 'medie' : 'primaria');
  return (['primaria', 'medie'] as const).filter(f => presenti.includes(f));
}
/** Posti dei ragazzi di cui non sappiamo la classe. */
export const senzaClasse = (persone: Marinaio[]) => persone.flatMap((x, p) => eRagazzo(x.ruolo) && !x.classe ? [p] : []);

export const pelli = ['#fbe0cb', '#f0c39d', '#d69a6c', '#a3683f', '#6b412a'];
export const capelli = ['#2b2320', '#6b3f24', '#d9a441', '#b5522b', '#b9b8b4', '#3f6fa8'];
export const maglie = ['#187d77', '#e95a36', '#60469d', '#d99a1e', '#2f6fb0', '#c4487a'];
export const stili = ['Corti', 'Caschetto', 'Lunghi', 'Ricci', 'Raccolti', 'Rasati'];
export const opzioniAspetto = { pelle: pelli.length, stile: stili.length, colore: capelli.length, maglia: maglie.length };
export const puntiMassimi = 17;

/** Accessori dell'avatar, dal punteggio che li sblocca. */
export const gradi = [
  { punti: 0, nome: 'Mozzo', accessorio: '' },
  { punti: 1, nome: 'Marinaio', accessorio: 'il foulard' },
  { punti: 3, nome: 'Nostromo', accessorio: 'il berretto da marinaio' },
  { punti: 6, nome: 'Timoniere', accessorio: 'la stella sulla maglia' },
  { punti: 10, nome: 'Capitano', accessorio: 'il cappello da capitano' },
];
export const grado = (punti: number) => gradi.filter(g => punti >= g.punti).at(-1)!;

/** Stile e colore di partenza per ruolo (vedi `ruoliCasa`): si cambiano con un tocco. */
const partenza = [[2, 1], [0, 0], [4, 2], [3, 1], [1, 0], [0, 1], [2, 3], [0, 2], [1, 4], [5, 4], [1, 1]];
export function nuovoMarinaio(ruolo: number, posto: number): Marinaio {
  const [stile, colore] = partenza[ruolo] ?? partenza[10];
  return { ruolo, pelle: 1, stile, colore, maglia: posto % maglie.length, punti: 0, stanco: false };
}

export const lunghezzaNome = 12;
const lettere = "abcdefghijklmnopqrstuvwxyzßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿ0123456789 '.-";
/** Nome come va sul foglio: solo caratteri che stampa e QR sanno scrivere, iniziali maiuscole. */
export function pulisciNome(testo: string): string {
  const base = testo.normalize('NFC').toLowerCase().replace(/[’`]/g, "'").replace(/ł/g, 'l').replace(/đ/g, 'd').replace(/ı/g, 'i');
  const tenute = [...base].map(c => lettere.includes(c) ? c : c.normalize('NFD').replace(/[^a-z]/g, '')).join('');
  return [...tenute.replace(/\s+/g, ' ').trim()].slice(0, lunghezzaNome).join('').trim()
    .replace(/(^|[ '-])([^ '-])/g, (_, prima: string, c: string) => prima + (c === 'ß' ? c : c.toUpperCase()));
}
/** Nomi di tutti, in ordine: per ognuno la lunghezza e poi il nome come numero in base 36. */
export function scriviNomi(persone: { nome?: string }[]): string {
  const base = BigInt(lettere.length + 1);
  return persone.map(({ nome }) => {
    const n = [...pulisciNome(nome ?? '').toLowerCase()].reduce((t, c) => t * base + BigInt(lettere.indexOf(c) + 1), 0n);
    const cifre = n ? n.toString(36).toUpperCase() : '';
    return base36(cifre.length) + cifre;
  }).join('');
}
export function leggiNomi(testo: string, persone: number): string[] | null {
  const base = BigInt(lettere.length + 1);
  const nomi: string[] = [];
  let i = 0;
  while (nomi.length < persone && i < testo.length) {
    const cifre = testo.slice(i + 1, i + 1 + parseInt(testo[i], 36));
    if (cifre.length !== parseInt(testo[i], 36)) return null;
    i += 1 + cifre.length;
    let n = [...cifre].reduce((t, c) => t * 36n + BigInt(parseInt(c, 36)), 0n);
    let nome = '';
    for (; n > 0n; n /= base) {
      const posto = Number(n % base);
      if (!posto) return null;
      nome = lettere[posto - 1] + nome;
    }
    if ([...nome].length > lunghezzaNome) return null;
    nomi.push(pulisciNome(nome));
  }
  return nomi.length === persone && i === testo.length ? nomi : null;
}

const base36 = (n: number) => n.toString(36).toUpperCase();
export function scriviAvatar(a: AvatarFoglio): string {
  const aspetto = ((a.pelle * 6 + a.stile) * 6 + a.colore) * 6 + a.maglia;
  return base36(aspetto).padStart(2, '0') + base36(Math.min(a.punti, puntiMassimi) * 2 + Number(a.stanco));
}
export function leggiAvatar(testo: string): AvatarFoglio | null {
  const n = parseInt(testo.slice(0, 2), 36);
  const p = parseInt(testo[2], 36);
  if (!(n < 1080) || !(p >= 0)) return null;
  return {
    pelle: Math.floor(n / 216), stile: Math.floor(n / 36) % 6, colore: Math.floor(n / 6) % 6, maglia: n % 6,
    punti: p >> 1, stanco: !!(p & 1),
  };
}
