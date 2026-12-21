import { RottaCore, cercaParoleSegnale, valutaSegnali } from './core';
import { codificaDiario, codificaMappa, decodificaDiario, decodificaMappa } from './codici';
import { Membro, Riga, Rotta, Settimana, areePersistenti, calcolaMare, membriDellaRiga, settimanaVuota } from './stato';
import { CENTRI_MARCATORI, layoutDiario } from './diario-layout';
import { chiaveCerchio, omografia, trovaMarcatori } from './omr';

declare const CORE: RottaCore;

const equipaggio: Membro[] = [
  { nome: 'Mamma', ruolo: 'genitore' },
  { nome: 'Papà', ruolo: 'genitore' },
  { nome: 'Lia', ruolo: 'figlio' },
];
const righe: Riga[] = [
  { id: 'dot-D3', regola: 'Schermi spenti', icona: '', descrizione: '', categoria: 'salute-fisica', vale_per: 'tutti' },
  { id: 'r1', regola: 'PASTI SENZA SCHERMI', icona: '', descrizione: '', categoria: 'dipendenza', vale_per: 'figli' },
];

describe('valutaSegnali', () => {
  it('un segnale immediato apre il pilota', () => {
    const esito = valutaSegnali(CORE, ['S3']);
    expect(esito.livello).toBe('pilota');
    expect(esito.aree.map(a => a.area.id)).toEqual(['cyberbullismo']);
  });
  it('ricatto e adescamento portano alla chiamata immediata', () => {
    expect(valutaSegnali(CORE, ['S5']).livello).toBe('chiamata');
  });
  it('il cumulativo resta sotto soglia con due segnali su tre richiesti', () => {
    expect(valutaSegnali(CORE, ['T23', 'S1']).livello).toBe('nessuno');
    expect(valutaSegnali(CORE, ['T23', 'S1', 'S2']).livello).toBe('pilota');
  });
  it('la domanda 33 da sola è un segnale debole', () => {
    expect(valutaSegnali(CORE, ['T33']).livello).toBe('nessuno');
  });
  it('la persistenza conta solo con almeno un segnale cumulativo nell\'area', () => {
    expect(valutaSegnali(CORE, [], ['dipendenza']).livello).toBe('nessuno');
    expect(valutaSegnali(CORE, ['T23'], ['dipendenza']).aree[0].motivo).toBe('persistenza');
  });
});

describe('cercaParoleSegnale', () => {
  it('riconosce le parole-segnale nella preoccupazione scritta', () => {
    expect(cercaParoleSegnale(CORE, ['Credo che lo stiano ricattando, chiede soldi'])).toContain('contatti');
    expect(cercaParoleSegnale(CORE, ['Mia figlia si fa del male'])).toContain('salute-mentale');
    expect(cercaParoleSegnale(CORE, ['sta sempre al telefono a tavola'])).toEqual([]);
  });
});

describe('codici', () => {
  it('diario: andata e ritorno', () => {
    const c = { famiglia: 'ab23cd', rotta: 2, settimana: 3, righe: 4, membri: 3, marePrecedente: [0, 2, 1, 1] as (0 | 1 | 2)[] };
    expect(decodificaDiario(codificaDiario(c))).toEqual(c);
    expect(decodificaDiario('RD1.<script>.1.1.1.1.-')).toBeNull();
  });
  it('mappa dei ragazzi: andata e ritorno, segnali compresi', () => {
    const m = { fascia: 'medie' as const, scogli: { 'dipendenza': 2 as const, 'salute-fisica': 1 as const }, segnali: ['R-dip', 'R-bull'] };
    expect(decodificaMappa(codificaMappa(m))).toEqual(m);
  });
});

describe('diario e mare', () => {
  it('ognuno segna la propria riga', () => {
    expect(membriDellaRiga(righe[1], equipaggio)).toEqual([2]);
    expect(membriDellaRiga(righe[0], equipaggio)).toEqual([0, 1, 2]);
  });
  it('il mare è calmo, mosso o agitato, mai una percentuale', () => {
    const s = settimanaVuota(1, righe, 3, []);
    expect(calcolaMare(s, righe[1], equipaggio)).toBe(2);
    s.segni['r1'][2] = [true, true, true, true, true, true, false];
    expect(calcolaMare(s, righe[1], equipaggio)).toBe(0);
    s.segni['r1'][2] = [true, true, true, true, false, false, false];
    expect(calcolaMare(s, righe[1], equipaggio)).toBe(1);
  });
  it('regola dei tre consigli', () => {
    const settimane: Settimana[] = [1, 2, 3].map(n => ({ ...settimanaVuota(n, righe, 3, []), chiusa: true, mare: { 'dot-D3': 0, r1: 2 } }));
    const rotta: Rotta = { numero: 1, destinazione: 'x', inizio: '', righe, settimane, completata: false };
    expect(areePersistenti(rotta)).toEqual(['dipendenza']);
  });
});

describe('lettura della foto', () => {
  it('omografia: i quattro angoli tornano esatti', () => {
    const foto: [number, number][] = [[103, 88], [905, 120], [930, 1290], [70, 1250]];
    const p = omografia(CENTRI_MARCATORI, foto);
    CENTRI_MARCATORI.forEach((m, i) => {
      const [x, y] = p(m);
      expect(Math.abs(x - foto[i][0]) < 1e-6 && Math.abs(y - foto[i][1]) < 1e-6).toBe(true);
    });
  });
  it('trova i quattro marcatori in un foglio sintetico', () => {
    const w = 420, h = 594, scala = 2;
    const grigi = new Uint8Array(w * h).fill(235);
    const quadrato = (cx: number, cy: number, lato: number) => {
      for (let y = Math.round(cy - lato / 2); y < cy + lato / 2; y++)
        for (let x = Math.round(cx - lato / 2); x < cx + lato / 2; x++) grigi[y * w + x] = 20;
    };
    CENTRI_MARCATORI.forEach(([x, y]) => quadrato(x * scala, y * scala, 16));
    const layout = layoutDiario(righe, equipaggio, ['Filtri attivi']);
    layout.cerchi.slice(0, 5).forEach(c => quadrato(c.x * scala, c.y * scala, 4));
    const trovati = trovaMarcatori(grigi, w, h);
    trovati.forEach(([x, y], i) => {
      expect(Math.abs(x - CENTRI_MARCATORI[i][0] * scala) < 1.5 && Math.abs(y - CENTRI_MARCATORI[i][1] * scala) < 1.5).toBe(true);
    });
    expect(chiaveCerchio('r1', 2, 6)).toBe('r1|2|6');
  });
});
