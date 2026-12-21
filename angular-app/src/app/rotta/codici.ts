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

/** RS2: indici stabili, a partire da zero. RS1 conserva i primi sei.
 * Ogni riga è una maschera di sette giorni; -1 = missione non scelta in quella settimana.
 * Il controllo sul codice serve solo a rilevare errori di trascrizione, non protegge i dati.
 */
export interface FoglioSemplice {
  temi: number[];
  medie: boolean;
  taglia: number;
  inizio: number;
  tappe: number;
  vela: number;
  prima: number[];
  ruoli?: number[];
  serie?: string;
  pagina?: number;
}

export const numeroMissioni = 39;
export const ruoliCasa = ['Mamma','Papà','Figlia','Figlio','Genitore','Adulto','Ragazza','Ragazzo','Nonna','Nonno','Persona'];
export const maxCasa = 10;
export const senzaRegistro = (n = 1) => Array<number>(numeroMissioni*n).fill(-1);
export const rigaCasa = (id:number,p:number) => p*numeroMissioni+id;
export function etichetteCasa(ruoli?:number[]): string[] {
  if (!ruoli) return ['Famiglia'];
  return ruoli.map((r,p) => {
    const indice = ruoli.slice(0,p+1).filter(x => x === r).length;
    return ruoliCasa[r] + (ruoli.indexOf(r) === ruoli.lastIndexOf(r) ? '' : ' '+indice);
  });
}
export function perPagina(n:number) {
  return Math.floor(180 / Math.max(30, n*7+2));
}
const base36 = (n: number) => n.toString(36).toUpperCase();
function controlloFoglio(s: string): string {
  let valore = 0;
  for (const lettera of s) valore = (valore * 37 + lettera.charCodeAt(0)) % 997;
  return base36(valore).padStart(2,'0');
}

export function codiceSemplice(f: FoglioSemplice): string {
  const giorno = new Date(f.inizio);
  const data = Date.UTC(giorno.getFullYear(),giorno.getMonth(),giorno.getDate()) / 86400000;
  // Due cifre per missione e tre per ogni coppia (missione, giorni) della settimana prima.
  const selezione = f.temi.map(i => base36(i).padStart(2,'0')).join('');
  const opzioni = (f.medie ? 9 : 0) + f.taglia * 3 + f.vela;
  if (f.ruoli) {
    // Identificativo casuale del foglio, non della famiglia. Nessun nome libero nel QR.
    const ruoli = f.ruoli.map(base36).join('');
    const valori = f.temi.flatMap(id => f.ruoli!.map((_,p) => f.prima[rigaCasa(id,p)] ?? -1));
    const storico = valori.every(v => v < 0) ? '0' : valori.map(v => base36(v+1).padStart(2,'0')).join('');
    const dati = ['RS3',base36(data),base36(f.tappe),selezione,base36(opzioni),ruoli,
      f.serie,base36(f.pagina ?? 0),storico].join('-');
    return dati+'-'+controlloFoglio(dati);
  }
  const settimana = f.prima.map((x,i) => x < 0 ? '' : base36(i*128+x).padStart(3,'0')).join('') || '0';
  const testo = ['RS2',base36(data),base36(f.tappe),selezione,base36(opzioni),settimana].join('-');
  return testo+'-'+controlloFoglio(testo);
}

export function leggiSemplice(codice: string): FoglioSemplice | null {
  const s = codice.trim().toUpperCase();
  if (s.startsWith('RS3-')) {
    if (!/^RS3-[A-Z0-9]{1,5}-[A-Z0-9]{1,5}-[A-Z0-9]{2,12}-[A-Z0-9]-[0-9A]{1,10}-[0-9A-Z]{6}-[0-5]-[A-Z0-9]{1,120}-[A-Z0-9]{2}$/.test(s)) return null;
    if (controlloFoglio(s.slice(0,-3)) !== s.slice(-2)) return null;
    const parti = s.split('-');
    const base = ['RS2',...parti.slice(1,5),'0'].join('-');
    const f = leggiSemplice(base+'-'+controlloFoglio(base));
    const ruoli = [...parti[5]].map(c => parseInt(c,36));
    const pagina = Number(parti[7]);
    if (!f || pagina*perPagina(ruoli.length) >= f.temi.length) return null;
    const prima = senzaRegistro(ruoli.length);
    if (parti[8] !== '0') {
      if (parti[8].length !== f.temi.length*ruoli.length*2) return null;
      const segni = parti[8].match(/../g)!.map(n => parseInt(n,36)-1);
      if (segni.some(x => x > 127)) return null;
      f.temi.forEach((id,i) => ruoli.forEach((_,p) => prima[rigaCasa(id,p)] = segni[i*ruoli.length+p]));
    }
    return {...f,ruoli,pagina,serie:parti[6],prima};
  }
  if (!/^RS[12]-[A-Z0-9]{1,5}-[A-Z0-9]{1,5}-[A-Z0-9]{1,12}-[A-Z0-9]-[A-Z0-9]{1,18}-[A-Z0-9]{2}$/.test(s)) return null;
  if (controlloFoglio(s.slice(0,-3)) !== s.slice(-2)) return null;
  const [versione,data,tappa,scelte,op,storico] = s.split('-');
  const [giorno,tappe,opzioni] = [data,tappa,op].map(x => parseInt(x,36));
  if (giorno < 18262 || giorno > 47481 || tappe > 999999 || opzioni > 17) return null;
  const d = new Date(giorno*86400000);
  const inizio = new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()).getTime();
  const prima = senzaRegistro();
  let temi: number[];
  if (versione === 'RS1') {
    const selezione = parseInt(scelte,36);
    if (selezione < 1 || selezione > 63 || (storico !== '0' && storico.length !== 12)) return null;
    temi = [0,1,2,3,4,5].filter(i => selezione & (1 << i));
    if (storico !== '0') {
      for (let i=0; i<6; i++) prima[i] = parseInt(storico.slice(i*2,i*2+2),36)-1;
      if (prima.some(x => x > 127)) return null;
    }
  } else {
    if (scelte.length % 2 || (storico !== '0' && storico.length % 3)) return null;
    temi = scelte.match(/../g)!.map(x => parseInt(x,36));
    if (temi.some((id,i) => id >= numeroMissioni || (i > 0 && id <= temi[i-1]))) return null;
    for (const blocco of storico.match(/.../g) ?? []) {
      const n = parseInt(blocco,36);
      const id = Math.floor(n/128);
      if (id >= numeroMissioni || prima[id] !== -1) return null;
      prima[id] = n % 128;
    }
  }
  return {inizio,tappe,temi,medie:opzioni >= 9,taglia:Math.floor(opzioni / 3) % 3,vela:opzioni % 3,prima};
}
