import { FoglioSemplice, pagineCasa } from './codici';
import { Membro, Riga, membriDellaRiga } from './stato';

/** Geometria del diario A4 (mm). Condivisa da stampa (jsPDF) e lettura della foto (OMR). */
export const PAGINA = { w: 210, h: 297 };
export const MARCATORE = 8;
/** Centri dei quattro quadrati neri agli angoli: alto-sx, alto-dx, basso-dx, basso-sx. */
export const CENTRI_MARCATORI: [number, number][] = [
  [14, 14],
  [196, 14],
  [196, 283],
  [14, 283],
];
export const QR = { x: 164, y: 22, lato: 26 };
export const X_GIORNI = Array.from({ length: 7 }, (_, i) => 100 + i * 13.5);
const Y_INIZIO = 56;
const Y_FINE_GRIGLIA = 238;
export const Y_SALPATA = 246;

export interface CerchioDiario {
  rigaId: string;
  membro: number;
  giorno: number;
  x: number;
  y: number;
  r: number;
}

export interface RigaStampata {
  riga: Riga;
  yTitolo: number;
  linee: { membro: number; y: number }[];
}

export interface CasellaSalpata {
  controllo: string;
  x: number;
  y: number;
  lato: number;
}

export interface LayoutDiario {
  righe: RigaStampata[];
  cerchi: CerchioDiario[];
  caselle: CasellaSalpata[];
  altezzaLinea: number;
}

export function layoutDiario(righe: Riga[], equipaggio: Membro[], controlli: string[]): LayoutDiario {
  const linee = righe.reduce((n, riga) => n + Math.max(1, membriDellaRiga(riga, equipaggio).length), 0);
  const titoli = righe.length * 7;
  const altezzaLinea = Math.max(5.2, Math.min(8, (Y_FINE_GRIGLIA - Y_INIZIO - titoli) / Math.max(1, linee)));
  const raggio = Math.min(2.6, altezzaLinea * 0.36);

  const stampate: RigaStampata[] = [];
  const cerchi: CerchioDiario[] = [];
  let y = Y_INIZIO;
  for (const riga of righe) {
    const yTitolo = y + 4.5;
    y += 7;
    const membri = membriDellaRiga(riga, equipaggio);
    const lineeRiga = membri.map(membro => {
      const yLinea = y + altezzaLinea / 2;
      X_GIORNI.forEach((x, giorno) => cerchi.push({ rigaId: riga.id, membro, giorno, x, y: yLinea, r: raggio }));
      y += altezzaLinea;
      return { membro, y: yLinea };
    });
    stampate.push({ riga, yTitolo, linee: lineeRiga });
  }

  const caselle: CasellaSalpata[] = controlli.map((controllo, i) => ({
    controllo,
    x: i % 2 === 0 ? 18 : 110,
    y: Y_SALPATA + 8 + Math.floor(i / 2) * 6.5,
    lato: 3.6,
  }));

  return { righe: stampate, cerchi, caselle, altezzaLinea };
}

// Un A4, una riga per missione. La geometria non dipende dal telefono o dalla dimensione del testo.
// L’area letta copre anche il QR più piccolo (152, 19, 37) dei fogli precedenti.
export const qrMissioni = {x:150, y:16, lato:42};
export const giorniMissioni = Array.from({length:7}, (_,i) => 101 + 14*i);
export function quotaMissione(i: number): number { return 82 + 30*i; }
export function schemaMissioni(): LayoutDiario {
  const cerchi: CerchioDiario[] = [];
  for (let riga = 0; riga < 6; riga++) {
    giorniMissioni.forEach((x,giorno) => {
      cerchi.push({rigaId:String(riga),membro:0,giorno,x,y:quotaMissione(riga)+4,r:3.55});
    });
  }
  return {cerchi, righe:[], caselle:[], altezzaLinea:30};
}

// RS3: colonne e righe sono identiche per il disegno e per il riconoscimento ottico.
export const colonneCasa = giorniMissioni.map((_,g) => 112+12.4*g);
/** Cerchio unico delle missioni una tantum. */
export const cerchioSingolo = {x:112, r:3.3};
export function geometriaCasa(f:FoglioSemplice) {
  const n = f.ruoli!.length;
  const pagine = pagineCasa(f.temi,n,f.vecchio);
  const righe = pagine[f.pagina ?? 0].map(riga => {
    const cima = 74+riga.cima;
    const passo = Math.min(11,(riga.altezza-2)/n);
    const quota = (p:number) => cima+riga.altezza/2+(riga.una ? 0 : (p-(n-1)/2)*passo);
    return {...riga,cima,passo,raggio:riga.una ? cerchioSingolo.r : Math.min(3.3,passo*0.37),quota};
  });
  const ultima = righe.at(-1)!;
  return {righe,ids:righe.map(r => r.id),fine:ultima.cima+ultima.altezza,pagine:pagine.length};
}
export function schemaCasa(f:FoglioSemplice):LayoutDiario {
  if (!f.ruoli) return schemaMissioni();
  const cerchi:CerchioDiario[] = [];
  for (const riga of geometriaCasa(f).righe) {
    const rigaId = String(riga.id);
    if (riga.una) {
      cerchi.push({rigaId,membro:0,giorno:0,x:cerchioSingolo.x,y:riga.quota(0),r:riga.raggio});
      continue;
    }
    f.ruoli.forEach((_,membro) => {
      colonneCasa.forEach((x,giorno) => cerchi.push({rigaId,membro,giorno,x,y:riga.quota(membro),r:riga.raggio}));
    });
  }
  return {cerchi,righe:[],caselle:[],altezzaLinea:11};
}
