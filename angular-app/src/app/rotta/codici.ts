import { Fascia } from './core';
import { Mare } from './stato';
import { AvatarFoglio, classiScuola, leggiAvatar, leggiNomi, nuovoMarinaio, scriviAvatar, scriviNomi } from './equipaggio';
import { livelloMassimo } from './gioco';
import { aree, numeroMissioni, unaTantum } from './missioni';

/**
 * Codici brevi per il QR, senza testo libero. L'unica cosa personale sono i nomi che la famiglia sceglie di
 * scrivere (formato RSA): stanno solo sul suo foglio.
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
  storico?: SettimanaPassata[];
  totale?: Totale;
  /** Regali per la barca: un bit per accessorio (vedi `regaliBarca`). */
  regali?: number;
  /** Assistente scelto dalla famiglia. */
  aiutante?: Aiutante;
  /** Un avatar per ogni ruolo, nello stesso ordine. */
  equipaggio?: AvatarFoglio[];
  /** Livello raggiunto in ciascuna area. */
  livelli?: number[];
  /** Missioni superate almeno una volta, in ordine crescente. */
  fatte?: number[];
  /** Cose che la famiglia faceva già prima di cominciare: non diventano missioni. */
  gia?: number[];
  /** Chi ha detto «Lo faccio io»: missione una tantum → posto nell'equipaggio. */
  responsabili?: Record<number,number>;
  /** Foglio stampato prima delle missioni una tantum: ogni missione ha sette cerchi per persona. */
  vecchio?: boolean;
}

/** Regali per la barca. Gli indici 0-7 sono quelli dei fogli RS5 e non cambiano significato. */
export const regaliBarca = ['Bandierina di famiglia','Vela a righe','Lanterna della buonanotte','Gabbiano a bordo',
  'Cannocchiale','Campana dei turni','Salvagente colorato','Timone dorato',
  'Clessidra di bordo','Amache per l’equipaggio','Forziere dei tesori','Biblioteca di bordo',
  'Delfini amici','Vele mimetiche','Tavola di famiglia','Bussola d’oro'];
export const contaRegali = (r = 0) => r.toString(2).split('1').length - 1;

/** Una settimana conclusa: missioni scelte e giorni segnati (0-7) per ciascuna persona. */
export interface SettimanaPassata {
  temi: number[];
  conteggi: number[];
}
/** Settimane più vecchie, riassunte per non far crescere troppo il QR. */
export interface Totale {
  settimane: number;
  possibili: number;
  giorni: number[];
}
export const budgetStorico = 150;

export const ruoliCasa = ['Mamma','Papà','Figlia','Figlio','Genitore','Adulto','Ragazza','Ragazzo','Nonna','Nonno','Persona'];
export const maxCasa = 10;
export const senzaRegistro = (n = 1) => Array<number>(numeroMissioni*n).fill(-1);
export const rigaCasa = (id:number,p:number) => p*numeroMissioni+id;
/** Ordine in cui si propongono i ruoli: gli indici di `ruoliCasa` sono sui fogli e non cambiano. */
export const ordineRuoli = [4,0,1,3,2,7,6,9,8,5,10];
/** Come chiamare ognuno: il nome scelto oppure il ruolo, numerato se ce n'è più di uno senza nome. */
export function etichetteCasa(ruoli?:number[], persone?:{nome?:string}[]): string[] {
  if (!ruoli) return ['Famiglia'];
  const senza = ruoli.map((r,p) => persone?.[p]?.nome ? -1 : r);
  return ruoli.map((r,p) => {
    if (senza[p] < 0) return persone![p].nome!;
    const indice = senza.slice(0,p+1).filter(x => x === r).length;
    return ruoliCasa[r] + (senza.indexOf(r) === senza.lastIndexOf(r) ? '' : ' '+indice);
  });
}
/** Spazio per lo storico nel QR: i nomi ne occupano un po', così il QR resta leggibile. */
export const spazioStorico = (persone?:{nome?:string}[]) =>
  Math.max(60,budgetStorico-(persone?.some(x => x.nome) ? scriviNomi(persone).length : 0));

export interface RigaPagina {
  id: number;
  una: boolean;
  /** Distanza dall'inizio dell'area delle missioni e altezza, in mm. */
  cima: number;
  altezza: number;
}
/**
 * Divide le missioni tra le pagine A4: prima quelle di ogni giorno, poi le una tantum, che occupano
 * meno spazio perché hanno un solo cerchio. Nei fogli vecchi ogni missione ha sette cerchi per persona.
 */
export function pagineCasa(temi:number[], n:number, vecchio = false): RigaPagina[][] {
  const spazio = 180;
  const singola = (id:number) => !vecchio && unaTantum.has(id);
  const minima = (id:number) => singola(id) ? 26 : Math.max(30,n*7+2);
  const comoda = (id:number) => singola(id) ? 30 : Math.max(44,n*11+4);
  const somma = (ids:number[], altezza:(id:number) => number) => ids.reduce((t,id) => t+altezza(id),0);
  const pagine: number[][] = [];
  for (const id of [...temi.filter(i => !singola(i)),...temi.filter(singola)]) {
    const ultima = pagine.at(-1);
    if (ultima && somma(ultima,minima)+minima(id) <= spazio) ultima.push(id);
    else pagine.push([id]);
  }
  return pagine.map(ids => {
    const [stretta,larga] = [somma(ids,minima),somma(ids,comoda)];
    const agio = larga <= spazio ? 1 : (spazio-stretta)/(larga-stretta);
    let cima = 0;
    return ids.map(id => {
      const altezza = minima(id)+(comoda(id)-minima(id))*agio;
      const riga = {id,una:singola(id),cima,altezza};
      cima += altezza;
      return riga;
    });
  });
}
const base36 = (n: number) => n.toString(36).toUpperCase();
/** `animale`: posto in `mascotte` a partire da 1; 0 se non è stato scelto. */
export interface Aiutante { animale: number; acceso: boolean }
/**
 * L'assistente sta nella parte alta del campo dei regali, che ha spazio libero: non serve un nuovo formato.
 * 0 = nessuna scelta; 1-4 = acceso con quell'animale; 5-9 = spento (5: senza animale).
 */
const scriviAiutante = (a?: Aiutante) => a?.acceso ? a.animale : a ? 5+a.animale : 0;
const leggiAiutante = (n: number): Aiutante | undefined => n ? {animale:n%5,acceso:n < 5} : undefined;
const baseRegali = 1 << regaliBarca.length;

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
    // Identificativo casuale del foglio, non della famiglia. Gli unici nomi sono quelli che la famiglia ha scritto.
    const ruoli = f.ruoli.map(base36).join('');
    const {storico,totale} = comprimiStorico(f.storico ?? [],f.totale,f.ruoli.length,spazioStorico(f.equipaggio));
    const equipaggio = f.ruoli.map((r,p) => scriviAvatar(f.equipaggio?.[p] ?? nuovoMarinaio(r,p))).join('');
    const livelli = aree.reduce((t,_,a) => t+(f.livelli?.[a] ?? 0)*4**a,0);
    const incarichi = f.temi.filter(id => unaTantum.has(id)).map(id => base36(f.responsabili?.[id] ?? 10)).join('');
    // RS8 aggiunge «cosa fate già», RS9 anche la classe di ogni ragazzo (una cifra per persona), RSA i nomi.
    const classi = f.ruoli.map((_,p) => f.equipaggio?.[p]?.classe ?? 0).join('');
    const conClassi = /[1-9]/.test(classi);
    const persone = f.ruoli.map((_,p) => ({nome:f.equipaggio?.[p]?.nome}));
    const conNomi = persone.some(x => x.nome);
    const gia = f.gia ?? [];
    const dati = [conNomi ? 'RSA' : conClassi ? 'RS9' : gia.length ? 'RS8' : 'RS7',base36(data),base36(f.tappe),selezione,base36(opzioni),ruoli,
      f.serie,base36(f.pagina ?? 0),base36((f.regali ?? 0)+scriviAiutante(f.aiutante)*baseRegali).padStart(4,'0'),
      equipaggio,base36(livelli).padStart(4,'0'),scriviFatte(f.fatte ?? []),...(gia.length || conClassi || conNomi ? [scriviFatte(gia)] : []),...(conClassi || conNomi ? [classi] : []),...(conNomi ? [scriviNomi(persone)] : []),incarichi || 'X',
      scriviStorico(storico,totale) || '0'].join('-');
    return dati+'-'+controlloFoglio(dati);
  }
  const settimana = f.prima.map((x,i) => x < 0 ? '' : base36(i*128+x).padStart(3,'0')).join('') || '0';
  const testo = ['RS2',base36(data),base36(f.tappe),selezione,base36(opzioni),settimana].join('-');
  return testo+'-'+controlloFoglio(testo);
}

/** Cinque missioni per carattere, senza gli zeri finali. */
function scriviFatte(fatte:number[]): string {
  const gruppi = Array.from({length:Math.ceil(numeroMissioni/5)},(_,k) =>
    base36([0,1,2,3,4].reduce((t,b) => t+(fatte.includes(k*5+b) ? 1<<b : 0),0)));
  return gruppi.join('').replace(/0+$/,'') || '0';
}
function leggiFatte(testo:string): number[] {
  return [...testo].flatMap((c,k) => [0,1,2,3,4].filter(b => parseInt(c,36) & (1<<b)).map(b => k*5+b));
}

function scriviStorico(storico:SettimanaPassata[], totale?:Totale): string {
  const t = totale ? 'T'+base36(totale.settimane).padStart(2,'0')+base36(totale.possibili).padStart(3,'0')
    +totale.giorni.map(g => base36(g).padStart(3,'0')).join('') : '';
  return t+storico.map(s => s.temi.length+s.temi.map(i => base36(i).padStart(2,'0')).join('')+s.conteggi.join('')).join('');
}

/** Riassume le settimane più vecchie in un totale finché lo storico sta nel QR. */
export function comprimiStorico(storico:SettimanaPassata[], totale:Totale|undefined, persone:number, spazio = budgetStorico) {
  let settimane = [...storico];
  let somma = totale ? {...totale,giorni:[...totale.giorni]} : undefined;
  while (settimane.length > 1 && scriviStorico(settimane,somma).length > spazio) {
    const vecchia = settimane[0];
    settimane = settimane.slice(1);
    somma ??= {settimane:0,possibili:0,giorni:Array(persone).fill(0)};
    somma.settimane++;
    somma.possibili += 7*vecchia.temi.filter(id => !unaTantum.has(id)).length;
    // Le una tantum non hanno giorni da sommare: restano tra le missioni fatte.
    vecchia.temi.forEach((id,i) => {
      if (!unaTantum.has(id)) somma!.giorni.forEach((_,p) => somma!.giorni[p] += vecchia.conteggi[i*persone+p]);
    });
  }
  return {storico:settimane,totale:somma};
}

function leggiStorico(testo:string, persone:number): {storico:SettimanaPassata[]; totale?:Totale} | null {
  const storico: SettimanaPassata[] = [];
  let totale: Totale | undefined;
  let i = 0;
  if (testo === '0') return {storico};
  if (testo[0] === 'T') {
    const lunghezza = 6+persone*3;
    if (testo.length < lunghezza) return null;
    const settimane = parseInt(testo.slice(1,3),36);
    const possibili = parseInt(testo.slice(3,6),36);
    const giorni = Array.from({length:persone},(_,p) => parseInt(testo.slice(6+p*3,9+p*3),36));
    if (!settimane || possibili > settimane*42 || giorni.some(g => g > possibili)) return null;
    totale = {settimane,possibili,giorni};
    i = lunghezza;
  }
  while (i < testo.length) {
    const n = Number(testo[i]);
    const fine = i+1+n*2+n*persone;
    if (!(n >= 1 && n <= 6) || fine > testo.length) return null;
    const temi = testo.slice(i+1,i+1+n*2).match(/../g)!.map(x => parseInt(x,36));
    const conteggi = [...testo.slice(i+1+n*2,fine)].map(Number);
    if (temi.some((id,k) => !(id < numeroMissioni) || (k && id <= temi[k-1])) || conteggi.some(c => !(c >= 0 && c <= 7))) return null;
    storico.push({temi,conteggi});
    i = fine;
  }
  return {storico,totale};
}

/** Converte i formati precedenti (maschere di una sola settimana) nello storico. */
function daMaschere(prima:number[], temi:number[], persone:number): SettimanaPassata[] {
  const presenti = temi.length ? temi : [];
  const usate = Array.from({length:numeroMissioni},(_,id) => id).filter(id => prima[rigaCasa(id,0)] >= 0);
  if (!usate.length) return [];
  const conta = (n:number) => n.toString(2).split('1').length-1;
  return [{temi:usate.length ? usate : presenti,conteggi:usate.flatMap(id => Array.from({length:persone},(_,p) => conta(Math.max(0,prima[rigaCasa(id,p)]))))}];
}

/** RS7: equipaggio, livelli, missioni fatte e responsabili stanno prima dello storico. RS8 aggiunge le abitudini dopo le fatte, RS9 anche le classi, RSA i nomi. */
function leggiCasa(s:string): FoglioSemplice | null {
  const forma = /^RS[789A]-[A-Z0-9]{1,5}-[A-Z0-9]{1,5}-[A-Z0-9]{2,12}-[A-Z0-9]-[0-9A]{1,10}-[0-9A-Z]{6}-[0-5]-[0-9A-Z]{4}-[0-9A-Z]{3,30}-[0-9A-Z]{4}(?:-[0-9A-V]{1,20}){1,3}(?:-[0-9A-Z]{1,180})?-(X|[0-9A]{1,6})-[A-Z0-9]{1,400}-[A-Z0-9]{2}$/;
  if (!forma.test(s) || controlloFoglio(s.slice(0,-3)) !== s.slice(-2)) return null;
  const parti = s.split('-');
  const versione = parseInt(s[2],36);
  if (parti.length !== 8+versione) return null;
  const gia = versione >= 8 ? leggiFatte(parti.splice(12,1)[0]) : [];
  const classi = versione >= 9 ? [...parti.splice(12,1)[0]].map(Number) : [];
  const nomi = versione >= 10 ? leggiNomi(parti.splice(12,1)[0],parti[5].length) : [];
  if (!nomi) return null;
  const base = ['RS2',...parti.slice(1,5),'0'].join('-');
  const f = leggiSemplice(base+'-'+controlloFoglio(base));
  const ruoli = [...parti[5]].map(c => parseInt(c,36));
  const n = ruoli.length;
  const pagina = Number(parti[7]);
  const regali = parseInt(parti[8],36) % baseRegali;
  const segnoAiutante = Math.floor(parseInt(parti[8],36)/baseRegali);
  const sommaLivelli = parseInt(parti[10],36);
  const fatte = leggiFatte(parti[11]);
  const passato = leggiStorico(parti[13],n);
  if (!f || !passato || parti[9].length !== n*3 || sommaLivelli >= 4**aree.length) return null;
  if (pagina >= pagineCasa(f.temi,n).length || [...fatte,...gia].some(id => id >= numeroMissioni)) return null;
  if (passato.storico.length+(passato.totale?.settimane ?? 0) > f.tappe) return null;
  // Un regalo per settimana conclusa; il foglio compilato può già contenere quello della settimana stessa.
  if (segnoAiutante > 9 || contaRegali(regali) > f.tappe+1) return null;
  const equipaggio = parti[9].match(/.../g)!.map(leggiAvatar);
  if (equipaggio.some(a => !a)) return null;
  if (versione >= 9 && (classi.length !== n || classi.some(c => !(c < classiScuola.length)))) return null;
  classi.forEach((classe,p) => { if (classe) equipaggio[p]!.classe = classe; });
  nomi.forEach((nome,p) => { if (nome) equipaggio[p]!.nome = nome; });
  const livelli = aree.map((_,a) => Math.min(livelloMassimo,Math.floor(sommaLivelli/4**a)%4));
  const singole = f.temi.filter(id => unaTantum.has(id));
  const incarichi = parti[12] === 'X' ? '' : parti[12];
  if (incarichi.length !== singole.length || [...incarichi].some(c => c !== 'A' && Number(c) >= n)) return null;
  const responsabili = Object.fromEntries(singole.flatMap((id,i) => incarichi[i] === 'A' ? [] : [[id,Number(incarichi[i])]]));
  return {...f,ruoli,pagina,serie:parti[6],prima:senzaRegistro(n),regali,aiutante:leggiAiutante(segnoAiutante),
    equipaggio:equipaggio as AvatarFoglio[],livelli,fatte,gia,responsabili,...passato,vecchio:undefined};
}

export function leggiSemplice(codice: string): FoglioSemplice | null {
  const s = codice.trim().toUpperCase();
  if (/^RS[789A]-/.test(s)) return leggiCasa(s);
  if (s.startsWith('RS4-') || s.startsWith('RS5-') || s.startsWith('RS6-')) {
    const nuovo = !s.startsWith('RS4-');
    const cifre = s.startsWith('RS6-') ? 4 : 2;
    const forma = new RegExp('^RS[456]-[A-Z0-9]{1,5}-[A-Z0-9]{1,5}-[A-Z0-9]{2,12}-[A-Z0-9]-[0-9A]{1,10}-[0-9A-Z]{6}-[0-5]-'
      + (nuovo ? `[0-9A-Z]{${cifre}}-` : '') + '[A-Z0-9]{1,400}-[A-Z0-9]{2}$');
    if (!forma.test(s)) return null;
    if (controlloFoglio(s.slice(0,-3)) !== s.slice(-2)) return null;
    const parti = s.split('-');
    // RS4 non aveva i regali: si inserisce un campo vuoto per leggere tutto allo stesso modo.
    if (!nuovo) parti.splice(8,0,'00');
    const regali = parseInt(parti[8],36);
    const base = ['RS2',...parti.slice(1,5),'0'].join('-');
    const f = leggiSemplice(base+'-'+controlloFoglio(base));
    const ruoli = [...parti[5]].map(c => parseInt(c,36));
    const pagina = Number(parti[7]);
    const passato = leggiStorico(parti[9],ruoli.length);
    if (!f || !passato || pagina >= pagineCasa(f.temi,ruoli.length,true).length) return null;
    if (passato.storico.length + (passato.totale?.settimane ?? 0) > f.tappe) return null;
    // Un regalo per settimana conclusa; il foglio compilato può già contenere quello della settimana stessa.
    if (!(regali < 1 << regaliBarca.length) || contaRegali(regali) > f.tappe+1) return null;
    return {...f,ruoli,pagina,serie:parti[6],prima:senzaRegistro(ruoli.length),regali,...passato};
  }
  if (s.startsWith('RS3-')) {
    if (!/^RS3-[A-Z0-9]{1,5}-[A-Z0-9]{1,5}-[A-Z0-9]{2,12}-[A-Z0-9]-[0-9A]{1,10}-[0-9A-Z]{6}-[0-5]-[A-Z0-9]{1,120}-[A-Z0-9]{2}$/.test(s)) return null;
    if (controlloFoglio(s.slice(0,-3)) !== s.slice(-2)) return null;
    const parti = s.split('-');
    const base = ['RS2',...parti.slice(1,5),'0'].join('-');
    const f = leggiSemplice(base+'-'+controlloFoglio(base));
    const ruoli = [...parti[5]].map(c => parseInt(c,36));
    const pagina = Number(parti[7]);
    if (!f || pagina >= pagineCasa(f.temi,ruoli.length,true).length) return null;
    const prima = senzaRegistro(ruoli.length);
    if (parti[8] !== '0') {
      if (parti[8].length !== f.temi.length*ruoli.length*2) return null;
      const segni = parti[8].match(/../g)!.map(n => parseInt(n,36)-1);
      if (segni.some(x => x > 127)) return null;
      f.temi.forEach((id,i) => ruoli.forEach((_,p) => prima[rigaCasa(id,p)] = segni[i*ruoli.length+p]));
    }
    return {...f,ruoli,pagina,serie:parti[6],prima,storico:daMaschere(prima,f.temi,ruoli.length)};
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
  return {inizio,tappe,temi,medie:opzioni >= 9,taglia:Math.floor(opzioni / 3) % 3,vela:opzioni % 3,prima,
    storico:daMaschere(prima,temi,1),vecchio:true};
}
