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
export const qrMissioni = {x:152, y:19, lato:37};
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
