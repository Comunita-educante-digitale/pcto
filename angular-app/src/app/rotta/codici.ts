import { Fascia } from './core';
import { Mare } from './stato';

/**
 * Codici brevi (niente nomi, niente testo libero): stanno in un QR poco denso
 * e non rivelano nulla a chi li legge senza l'app.
 */

const SIGLE: Record<string, string> = {
  'dipendenza': 'dp', 'cyberbullismo': 'cb', 'isolamento': 'is', 'privacy': 'pr',
  'contenuti-inappropriati': 'ci', 'salute-mentale': 'sm', 'salute-fisica': 'sf', 'impatto-cognitivo': 'ic',
};
const DA_SIGLA = Object.fromEntries(Object.entries(SIGLE).map(([k, v]) => [v, k]));

export interface CodiceDiario {
  famiglia: string;
  rotta: number;
  settimana: number;
  righe: number;
  membri: number;
  marePrecedente: Mare[];
}

export function codificaDiario(c: CodiceDiario): string {
  return ['RD1', c.famiglia, c.rotta, c.settimana, c.righe, c.membri, c.marePrecedente.join('') || '-'].join('.');
}

export function decodificaDiario(testo: string): CodiceDiario | null {
  const parti = testo.trim().split('.');
  if (parti.length !== 7 || parti[0] !== 'RD1') return null;
  const [, famiglia, rotta, settimana, righe, membri, mare] = parti;
  const numeri = [rotta, settimana, righe, membri].map(Number);
  if (!/^[a-z0-9]{6}$/.test(famiglia) || numeri.some(n => !Number.isInteger(n) || n < 0 || n > 20)) return null;
  const marePrecedente = mare === '-' ? [] : mare.split('').map(Number).filter(n => n >= 0 && n <= 2) as Mare[];
  return { famiglia, rotta: numeri[0], settimana: numeri[1], righe: numeri[2], membri: numeri[3], marePrecedente };
}

export interface MappaRagazzi {
  fascia: Fascia;
  scogli: Record<string, Mare>;
  segnali: string[];
}

export function codificaMappa(m: MappaRagazzi): string {
  const scogli = Object.entries(m.scogli)
    .filter(([categoria]) => SIGLE[categoria])
    .map(([categoria, mare]) => SIGLE[categoria] + mare)
    .join('');
  const segnali = m.segnali.map(s => s.replace(/^R-/, '')).join(',');
  return `RM1-${m.fascia === 'primaria' ? 'p' : 'm'}-${scogli || '0'}-${segnali || '0'}`.toUpperCase();
}

export function decodificaMappa(testo: string): MappaRagazzi | null {
  const parti = testo.trim().toLowerCase().split('-');
  if (parti.length !== 4 || parti[0] !== 'rm1' || !['p', 'm'].includes(parti[1])) return null;
  const scogli: Record<string, Mare> = {};
  if (parti[2] !== '0') {
    const coppie = parti[2].match(/[a-z]{2}[0-2]/g) || [];
    for (const coppia of coppie) {
      const categoria = DA_SIGLA[coppia.slice(0, 2)];
      if (categoria) scogli[categoria] = Number(coppia[2]) as Mare;
    }
  }
  const segnali = parti[3] === '0' ? [] : parti[3].split(',').filter(s => /^[a-z]{2,6}$/.test(s)).map(s => 'R-' + s);
  return { fascia: parti[1] === 'p' ? 'primaria' : 'medie', scogli, segnali };
}
