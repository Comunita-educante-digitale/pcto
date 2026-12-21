import { RottaCore, cercaParoleSegnale, valutaSegnali } from './core';
import { etichetteCasa, rigaCasa, perPagina, codiceSemplice, leggiSemplice, senzaRegistro, codificaDiario, codificaMappa, decodificaDiario, decodificaMappa } from './codici';
import { Membro, Riga, Rotta, Settimana, areePersistenti, calcolaMare, membriDellaRiga, settimanaVuota } from './stato';
import { schemaCasa, CENTRI_MARCATORI, layoutDiario } from './diario-layout';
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

describe('Foglio delle missioni di famiglia', () => {
  const base = {inizio:new Date(2026,2,29).getTime(), tappe:8, temi:[0,2,5],
    medie:true, taglia:2, vela:1, prima:[127,-1,0,-1,7,65,...senzaRegistro().slice(6)]};
  it('ricostruisce le selezioni e i giorni anche senza dati del browser', () => {
    for (let scelta = 1; scelta < 64; scelta++) {
      const temi = [0,1,2,3,4,5].filter(i => scelta & (1 << i));
      const f = {...base, temi};
      expect(leggiSemplice(codiceSemplice(f))).toEqual(f);
    }
  });
  it('distingue la prima settimana da quella senza cerchi pieni', () => {
    const f = {...base, tappe:0, prima:senzaRegistro()};
    expect(leggiSemplice(codiceSemplice(f))?.prima).toEqual(senzaRegistro());
    expect(leggiSemplice(codiceSemplice({...base,prima:[0,0,0,0,0,0]}))?.prima.slice(0,6)).toEqual([0,0,0,0,0,0]);
  });
  it('recupera fogli precedenti e confronta fino a sei missioni anche oltre il bit 31', () => {
    expect(leggiSemplice('RS1-G20-0-1R-9-0-HV')?.temi).toEqual([0,1,2,3,4,5]);
    const prima = senzaRegistro();
    const temi = [0,8,12,31,34,38];
    temi.forEach((id,i) => prima[id] = i === 5 ? 127 : i);
    const f = {...base,temi,prima};
    expect(leggiSemplice(codiceSemplice(f))).toEqual(f);
    expect(leggiSemplice(codiceSemplice({...f,temi:[2,2]}))).toBeNull();
    expect(leggiSemplice(codiceSemplice({...f,temi:[39]}))).toBeNull();
  });
  it('rifiuta errori di trascrizione e codici di altre attività', () => {
    expect(leggiSemplice(codiceSemplice(base).replace('-8-', '-7-'))).toBeNull();
    expect(leggiSemplice('RD1.kitcar.1.1.4.4.1111')).toBeNull();
  });
});

describe('Una riga per ogni partecipante', () => {
  const base = {inizio:new Date(2026,11,21).getTime(), tappe:1, temi:[0,3,5,11,24,38],
    medie:true, taglia:0, vela:1, serie:'A18Q96'};
  it('distingue anche due adulti e due figli con lo stesso ruolo', () => {
    expect(etichetteCasa([4,4,3,3])).toEqual(['Genitore 1','Genitore 2','Figlio 1','Figlio 2']);
    expect(etichetteCasa()).toEqual(['Famiglia']);
  });
  it('separa giorni, persone e missioni fra le pagine e nel QR', () => {
    for (let n = 1; n <= 10; n++) {
      const ruoli = Array.from({length:n},(_,p) => p);
      const prima = senzaRegistro(n);
      base.temi.forEach(id => ruoli.forEach((_,p) => prima[rigaCasa(id,p)] = (id+p*7)%128));
      const chiavi = new Set<string>();
      for (let pagina=0; pagina<Math.ceil(6/perPagina(n)); pagina++) {
        const foglio = {...base,ruoli,pagina,prima};
        const letto = leggiSemplice(codiceSemplice(foglio))!;
        expect(letto.prima).toEqual(prima);
        expect(letto.ruoli).toEqual(ruoli);
        expect(letto.pagina).toBe(pagina);
        for (const c of schemaCasa(letto).cerchi) {
          expect(c.y-c.r>73 && c.y+c.r<255).toBe(true);
          chiavi.add(chiaveCerchio(c.rigaId,c.membro,c.giorno));
        }
      }
      expect(chiavi.size).toBe(6*n*7);
    }
  });
});
