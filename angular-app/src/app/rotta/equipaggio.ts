/**
 * L'equipaggio: ruolo in famiglia, aspetto dell'avatar e punti guadagnati.
 * Nessun nome: nel QR ogni persona occupa tre caratteri.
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
}
export interface Marinaio extends AvatarFoglio {
  ruolo: number;
}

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
