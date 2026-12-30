import { RottaCore, cercaParoleSegnale, valutaSegnali } from './core';
import { regaliBarca, comprimiStorico, budgetStorico, etichetteCasa, rigaCasa, pagineCasa, codiceSemplice, leggiSemplice, senzaRegistro, codificaDiario, codificaMappa, decodificaDiario, decodificaMappa } from './codici';
import { Membro, Riga, Rotta, Settimana, areePersistenti, calcolaMare, membriDellaRiga, settimanaVuota } from './stato';
import { matriceQr } from './qr';
import { geometriaCasa, schemaCasa, CENTRI_MARCATORI, layoutDiario } from './diario-layout';
import { aree, areaDi, generate, isole, missioniArea, numeroMissioni, parteDa, perClasse, temi as missioni, unaTantum } from './missioni';
import { aggiungiFatte, avanzamento, haRispettato, motivoMissione, proposteArea, superata } from './gioco';
import { StatoAssistente, daLeggere, fileVoce, indicazione } from './consigliere';
import { tutteLeFrasi } from './frasi';
import { comeSiFa } from './spiegazioni';
import { abitudini, abitudiniArea, consigliate, vociEssenziali, domandeSentinella, promemoriaPediatra, sentinelle, valutaSentinelle } from './abitudini';
import { classiScuola, fasceFamiglia, leggiAvatar, nuovoMarinaio, scriviAvatar, senzaClasse, leggiNomi, pulisciNome, scriviNomi } from './equipaggio';
import { chiaveCerchio, omografia, trovaMarcatori } from './omr';

declare const CORE: RottaCore;
declare const ESISTE: (file: string) => boolean;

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
      const {storico, vecchio, ...letto} = leggiSemplice(codiceSemplice(f))!;
      expect(letto).toEqual(f);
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
    const {storico, vecchio, ...letto} = leggiSemplice(codiceSemplice(f))!;
    expect(letto).toEqual(f);
    expect(storico).toEqual([{temi,conteggi:[0,1,1,2,1,7]}]);
    expect(leggiSemplice(codiceSemplice({...f,temi:[2,2]}))).toBeNull();
    expect(leggiSemplice(codiceSemplice({...f,temi:[numeroMissioni]}))).toBeNull();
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
      const storico = [{temi:base.temi,conteggi:base.temi.flatMap(id => ruoli.map((_,p) => (id+p)%8))}];
      const chiavi = new Set<string>();
      const singole = base.temi.filter(id => unaTantum.has(id)).length;
      for (let pagina=0; pagina<pagineCasa(base.temi,n).length; pagina++) {
        const foglio = {...base,ruoli,pagina,prima:senzaRegistro(n),storico};
        const letto = leggiSemplice(codiceSemplice(foglio))!;
        expect(letto.storico).toEqual(storico);
        expect(letto.ruoli).toEqual(ruoli);
        expect(letto.pagina).toBe(pagina);
        for (const c of schemaCasa(letto).cerchi) {
          expect(c.y-c.r>73 && c.y+c.r<255).toBe(true);
          chiavi.add(chiaveCerchio(c.rigaId,c.membro,c.giorno));
        }
      }
      expect(chiavi.size).toBe((6-singole)*n*7+singole);
    }
  });
});

describe('Storico di più settimane nel QR', () => {
  const base = {inizio:new Date(2027,0,4).getTime(), medie:false, taglia:0, vela:2, serie:'Q7Z1K2', pagina:0, temi:[1,4,9]};
  it('accumula le settimane e le rilegge identiche', () => {
    const ruoli = [0,1,3,2];
    const storico = Array.from({length:3},(_,w) => ({temi:[w,10+w,20+w], conteggi:Array.from({length:12},(_,k) => (k+w)%8)}));
    const f = {...base, ruoli, tappe:3, prima:senzaRegistro(4), storico};
    const letto = leggiSemplice(codiceSemplice(f))!;
    expect(letto.storico).toEqual(storico);
    expect(letto.totale).toBe(undefined);
  });
  it('oltre il limite riassume le settimane vecchie senza perdere i totali', () => {
    const ruoli = Array.from({length:10},(_,p) => p);
    const storico = Array.from({length:30},(_,w) => ({temi:[0,5,8,20,29,37], conteggi:Array.from({length:60},(_,k) => (k*3+w)%8)}));
    const atteso = Array.from({length:10},(_,p) => storico.reduce((t,s) => t+s.temi.reduce((u,_,i) => u+s.conteggi[i*10+p],0),0));
    const f = {...base, ruoli, tappe:30, prima:senzaRegistro(10), storico};
    const codice = codiceSemplice(f);
    const letto = leggiSemplice(codice)!;
    const giorni = ruoli.map((_,p) => (letto.totale?.giorni[p] ?? 0) + letto.storico!.reduce((t,s) => t+s.temi.reduce((u,_,i) => u+s.conteggi[i*10+p],0),0));
    expect(giorni).toEqual(atteso);
    expect((letto.totale?.settimane ?? 0) + letto.storico!.length).toBe(30);
    expect(codice.length < budgetStorico+150).toBe(true);
    expect(matriceQr(codice).length <= 69).toBe(true);
  });
  it('rifiuta storici impossibili', () => {
    const f = {...base, ruoli:[0], tappe:0, prima:senzaRegistro(1), storico:[{temi:[1],conteggi:[3]}]};
    expect(leggiSemplice(codiceSemplice(f))).toBeNull();
    const g = {...f, tappe:1, storico:[{temi:[1],conteggi:[8]}]};
    expect(leggiSemplice(codiceSemplice(g))).toBeNull();
  });
});

describe('Regali per la barca nel QR', () => {
  const base = {inizio:new Date(2027,1,1).getTime(), medie:true, taglia:0, vela:1, serie:'R3GAL1', pagina:0, temi:[2,7],
    ruoli:[0,3], prima:senzaRegistro(2), storico:[{temi:[2,7],conteggi:[3,4,5,6]}]};
  it('conserva regali, vela e storico', () => {
    const f = {...base, tappe:3, regali:0b10100101};
    const letto = leggiSemplice(codiceSemplice(f))!;
    expect(letto.regali).toBe(0b10100101);
    expect(letto.vela).toBe(1);
    expect(letto.storico).toEqual(base.storico);
    expect(regaliBarca.length).toBe(16);
  });
  it('conserva i regali delle nuove isole e legge i QR RS5', () => {
    const f = {...base, tappe:12, regali:0b1010000000000101};
    expect(leggiSemplice(codiceSemplice(f))!.regali).toBe(0b1010000000000101);
    // Foglio RS5 stampato prima di questa versione: otto regali, indici invariati.
    const rs5 = leggiSemplice('RS5-G20-8-000409-2-01-TUTT1X-0-73-0-A1')!;
    expect(rs5.regali).toBe(255);
    expect(rs5.tappe).toBe(8);
  });
  it('non accetta più regali delle settimane navigate', () => {
    expect(leggiSemplice(codiceSemplice({...base, tappe:1, regali:0b111}))).toBeNull();
    expect(leggiSemplice(codiceSemplice({...base, tappe:1, regali:0b11}))?.regali).toBe(3);
  });
});

describe('Fogli stampati prima delle missioni una tantum', () => {
  it('conserva sette cerchi per persona e la stessa geometria', () => {
    const rs5 = leggiSemplice('RS5-G20-8-000409-2-01-TUTT1X-0-73-0-A1')!;
    expect(rs5.vecchio).toBe(true);
    expect(schemaCasa(rs5).cerchi.length).toBe(3*2*7);
    // PEGI (11) e filtri (18) oggi sono una tantum, ma sul foglio vecchio hanno la riga intera.
    const f = {...rs5,temi:[0,11,18]};
    expect(geometriaCasa(f).righe.map(r => [r.cima,r.altezza,r.una])).toEqual([[74,44,false],[118,44,false],[162,44,false]]);
    expect(pagineCasa([0,1,2,3,4,5],4,true).map(p => p.map(r => r.altezza))).toEqual([[30,30,30,30,30,30]]);
  });
});

describe('Missioni una tantum, livelli ed equipaggio nel QR', () => {
  const ruoli = [0,1,3];
  const equipaggio = ruoli.map((r,p) => ({...nuovoMarinaio(r,p),punti:p*5,stanco:p === 2})).map(({ruolo,...a}) => a);
  const f = {inizio:new Date(2027,2,1).getTime(), tappe:4, temi:[0,14,18,44], medie:false, taglia:0, vela:0, serie:'L1V3LL', pagina:0,
    ruoli, prima:senzaRegistro(3), regali:0, equipaggio, livelli:[1,2,0,0,3,0,0,1], fatte:[0,7,14,39,83], responsabili:{14:1} as Record<number,number>};
  it('andata e ritorno di tutto lo stato', () => {
    const letto = leggiSemplice(codiceSemplice(f))!;
    expect(letto.equipaggio).toEqual(equipaggio);
    expect(letto.livelli).toEqual(f.livelli);
    expect(letto.fatte).toEqual(f.fatte);
    expect(letto.responsabili).toEqual({14:1});
    expect(!!letto.vecchio).toBe(false);
    expect(leggiSemplice(codiceSemplice({...f,responsabili:{14:7}}))).toBeNull();
  });
  it('ogni aspetto si ritrova', () => {
    for (let n = 0; n < 1080; n++) {
      const a = leggiAvatar(n.toString(36).toUpperCase().padStart(2,'0')+'3')!;
      expect(scriviAvatar(a)).toBe(n.toString(36).toUpperCase().padStart(2,'0')+'3');
    }
    expect(leggiAvatar('ZZ0')).toBeNull();
  });
  it('una tantum in fondo, con un solo cerchio dentro il foglio', () => {
    expect(geometriaCasa(f).ids).toEqual([0,44,14,18]);
    const cerchi = schemaCasa(f).cerchi;
    expect(cerchi.length).toBe(2*3*7+2);
    expect(cerchi.filter(c => c.rigaId === '14').length).toBe(1);
    for (let n = 1; n <= 10; n++) {
      for (const temi of [[0,1,14,18,33,38],[6,7,11,13,14,15],[0,1,2,3,4,14]]) {
        const pagine = pagineCasa(temi,n);
        expect(pagine.flat().map(r => r.id).sort((a,b) => a-b)).toEqual(temi);
        expect(pagine.every(p => p.at(-1)!.cima+p.at(-1)!.altezza < 180.001)).toBe(true);
        expect(pagine.length <= 6).toBe(true);
      }
    }
  });
  it('il QR più pieno resta leggibile', () => {
    const tanti = Array.from({length:10},(_,p) => p);
    const storico = Array.from({length:12},(_,w) => ({temi:[0,1,2,3,4,5],conteggi:Array.from({length:60},(_,k) => (k+w)%8)}));
    const codice = codiceSemplice({...f,ruoli:tanti,equipaggio:undefined,prima:senzaRegistro(10),tappe:12,storico,
      temi:[6,7,11,13,14,15],responsabili:{},fatte:Array.from({length:numeroMissioni},(_,i) => i)});
    expect(leggiSemplice(codice)?.fatte?.length).toBe(numeroMissioni);
    expect(matriceQr(codice).length <= 69).toBe(true);
  });
});

describe('Cosa fate già', () => {
  it('ogni missione di partenza e di livello ha la sua abitudine; le nate no', () => {
    missioni.forEach((_,id) => expect(id in abitudini).toBe(!Object.values(generate).includes(id)));
  });
  it('non ripropone ciò che si fa già e lo conta nel livello', () => {
    const cinque = aree[3].proposte;
    expect(proposteArea(3,0,[],[cinque[0]]).includes(cinque[0])).toBe(false);
    const a = avanzamento(3,0,[],cinque.slice(0,3));
    expect([a.fatte,a.vostre,a.servono,a.pronta,a.mancaUna]).toEqual([3,3,4,false,false]);
    expect(avanzamento(3,0,[cinque[3]],cinque.slice(0,3)).pronta).toBe(true);
  });
  it('per la medaglia serve una missione fatta insieme, se ne resta almeno una', () => {
    const cinque = aree[3].proposte;
    const quasi = avanzamento(3,0,[],cinque.slice(0,4));
    expect([quasi.pronta,quasi.mancaUna,quasi.percento]).toEqual([false,true,90]);
    const tutte = avanzamento(3,0,[],cinque);
    expect([tutte.pronta,tutte.percento,tutte.vostre,tutte.totale]).toEqual([true,100,5,5]);
  });
  it('il questionario iniziale fa già avanzare le aree', () => {
    const tutto = vociEssenziali.map(v => v.id);
    aree.forEach((x,a) => expect(avanzamento(a,0,[],tutto).vostre).toBe(x.proposte.filter(id => tutto.includes(id)).length));
    expect(avanzamento(0,0,[],[7,8]).fatte).toBe(2);
  });
  it('se i telefoni restano già fuori dalle camere non lo richiede; l’orario invece si controlla', () => {
    const sonno = proposteArea(1,0,[],[14]);
    expect([sonno.includes(14),sonno.includes(39)]).toEqual([false,false]);
    expect(proposteArea(1,0,[14],[]).includes(39)).toBe(true);
    expect(proposteArea(0,0,[],[7]).includes(40)).toBe(true);
  });
  it('chiede le missioni fino al livello raggiunto, o solo quelle nuove', () => {
    expect(abitudiniArea(0,0,[7])).toEqual([16,6,8,29,2]);
    expect(abitudiniArea(0,1,[],true)).toEqual([44,45,46]);
    expect(abitudiniArea(0,3,[],true)).toEqual([]);
  });
  it('sta nel QR (RS8); senza abitudini il foglio resta RS7', () => {
    const f = {inizio:new Date(2027,2,1).getTime(),tappe:1,temi:[0,14],medie:false,taglia:0,vela:0,serie:'G1A000',pagina:0,
      ruoli:[0,3],prima:senzaRegistro(2),regali:0,livelli:[0,0,0,0,0,0,0,0],fatte:[2],responsabili:{}};
    expect(codiceSemplice(f).slice(0,4)).toBe('RS7-');
    expect(leggiSemplice(codiceSemplice(f))?.gia).toEqual([]);
    const codice = codiceSemplice({...f,gia:[1,7,38,83]});
    expect(codice.slice(0,4)).toBe('RS8-');
    expect(leggiSemplice(codice)?.gia).toEqual([1,7,38,83]);
    expect(leggiSemplice(codice)?.fatte).toEqual([2]);
    expect(leggiSemplice(codice.replace('RS8','RS7'))).toBeNull();
    const gia = Object.keys(abitudini).map(Number);
    const storico = Array.from({length:12},(_,w) => ({temi:[0,1,2,3,4,5],conteggi:Array.from({length:60},(_,k) => (k+w)%8)}));
    const pieno = codiceSemplice({...f,ruoli:Array.from({length:10},(_,p) => p),prima:senzaRegistro(10),tappe:12,storico,
      temi:[6,7,11,13,14,15],fatte:Array.from({length:numeroMissioni},(_,i) => i),gia});
    expect(leggiSemplice(pieno)?.gia).toEqual(gia);
    expect(matriceQr(pieno).length <= 69).toBe(true);
  });
});

describe('Classe di ogni ragazzo', () => {
  const con = (ruolo:number, classe?:number) => ({...nuovoMarinaio(ruolo,0),classe});
  it('figli in scuole diverse danno due fasce; gli adulti non contano', () => {
    expect(fasceFamiglia([con(0),con(2,3),con(3,5)])).toEqual(['primaria','medie']);
    expect(fasceFamiglia([con(0),con(3,4)])).toEqual(['medie']);
    expect(fasceFamiglia([con(0),con(1)])).toEqual([]);
    expect(fasceFamiglia([con(3)],true)).toEqual(['medie']);
    expect(senzaClasse([con(0),con(2,3),con(3)])).toEqual([2]);
  });
  it('sta nel QR (RS9), anche con il foglio più pieno', () => {
    const ruoli = [0,2,3];
    const f = {inizio:new Date(2027,2,1).getTime(),tappe:1,temi:[0,14],medie:false,taglia:0,vela:0,serie:'C1A55E',pagina:0,
      ruoli,prima:senzaRegistro(3),regali:0,livelli:[0,0,0,0,0,0,0,0],fatte:[2],responsabili:{},
      equipaggio:[con(0),con(2,3),con(3,5)]};
    for (const gia of [[],[1,83]]) {
      const codice = codiceSemplice({...f,gia});
      const letto = leggiSemplice(codice)!;
      expect(codice.slice(0,4)).toBe('RS9-');
      expect(letto.equipaggio!.map(a => a.classe ?? 0)).toEqual([0,3,5]);
      expect([letto.gia,letto.fatte]).toEqual([gia,[2]]);
      expect(leggiSemplice(codice.replace('RS9','RS8'))).toBeNull();
    }
    const tutti = Object.keys(abitudini).map(Number);
    const storico = Array.from({length:12},(_,w) => ({temi:[0,1,2,3,4,5],conteggi:Array.from({length:60},(_,k) => (k+w)%8)}));
    const pieno = codiceSemplice({...f,ruoli:Array(10).fill(3),equipaggio:Array.from({length:10},() => con(3,classiScuola.length-1)),
      prima:senzaRegistro(10),tappe:12,storico,temi:[6,7,11,13,14,15],fatte:Array.from({length:numeroMissioni},(_,i) => i),gia:tutti});
    expect(leggiSemplice(pieno)?.equipaggio?.every(a => a.classe === 7)).toBe(true);
    expect(matriceQr(pieno).length <= 73).toBe(true);
  });
  it('i testi per classe sono brevi: sul foglio possono comparire entrambi', () => {
    Object.entries(perClasse).forEach(([id,testi]) => {
      expect(Number(id) < numeroMissioni).toBe(true);
      expect(testi.join('').length <= 165).toBe(true);
    });
  });
});

describe('Domande sentinella', () => {
  const chiedi = (scelte:number[], risposte:Record<string,number> = {}) => domandeSentinella(CORE,scelte,risposte);
  const esito = (scelte:number[], r:Record<string,number>) => valutaSentinelle(CORE,chiedi(scelte,r),r);
  it('una o due per area, tre per i social, con testi del foglio core', () => {
    sentinelle.forEach((ids,a) => expect(chiedi([a]).map(d => d.id)).toEqual(ids));
    expect(chiedi(aree.map((_,a) => a)).length).toBe(new Set(sentinelle.flat()).size);
  });
  it('un «Sì» apre le altre domande dell’area, poi durata, frequenza e conseguenze', () => {
    expect(chiedi([0],{S1:1}).map(d => d.id)).toEqual(['S1','S2','T23','S8','S10','S15','durata:dipendenza','frequenza:dipendenza','conseguenze:dipendenza']);
    expect(chiedi([0],{S1:0}).length).toBe(2);
  });
  it('un segnale breve e occasionale: da tenere d’occhio, senza consiglio', () => {
    const r = {S1:1,'durata:dipendenza':0,'frequenza:dipendenza':0};
    expect(esito([0],r).consiglio.length).toBe(0);
    expect(esito([0],r).osservare.map(a => a.id)).toEqual(['dipendenza']);
  });
  it('se dura da qualche settimana e succede quasi ogni giorno o pesa, consigliamo il pediatra', () => {
    expect(esito([0],{S1:1,'durata:dipendenza':1,'frequenza:dipendenza':2}).consiglio.map(a => a.id)).toEqual(['dipendenza']);
    expect(esito([0],{S1:1,'durata:dipendenza':2,'conseguenze:dipendenza':1}).consiglio.map(a => a.id)).toEqual(['dipendenza']);
    expect(esito([0],{S1:1,'durata:dipendenza':0,'frequenza:dipendenza':2,'conseguenze:dipendenza':1}).consiglio.length).toBe(0);
    expect(esito([0],{S1:1,S2:1,T23:1}).consiglio.map(a => a.id)).toEqual(['dipendenza']);
  });
  it('un segnale debole si chiede ma da solo non basta', () => {
    expect(esito([1],{S8:1,S12:1}).consiglio.length).toBe(0);
    expect(esito([1],{S8:1,S11:1}).consiglio.map(a => a.id)).toEqual(['salute-fisica']);
  });
  it('il sonno apre le domande sul sonno, senza doppioni quando conta in due aree', () => {
    expect(chiedi([1],{S8:1}).map(d => d.id)).toEqual(['S8','T19','S11','S12','durata:salute-fisica','frequenza:salute-fisica','conseguenze:salute-fisica','S7']);
    aree.forEach((_,a) => aree.forEach((_,c) => {
      const ids = chiedi([a,c],{S1:1,S2:1,S3:1,S4:1,S6:1,S7:1,S8:1}).map(d => d.id);
      expect(new Set(ids).size).toBe(ids.length);
    }));
  });
  it('i segnali gravi bastano da soli; per i ricatti nessuna domanda in più', () => {
    expect(esito([1],{S7:1}).consiglio.map(a => a.id)).toEqual(['salute-mentale']);
    expect(chiedi([1],{S7:1}).map(d => d.id)).toContain('parlato:salute-mentale');
    expect(esito([4],{S5:1}).consiglio[0].livello).toBe('chiamata');
    expect(chiedi([4],{S5:1}).length).toBe(3);
  });
  it('chi partecipa alle offese: un like da solo si affronta in casa, il resto anche con la scuola', () => {
    expect(chiedi([4],{S18:1}).map(d => d.id)).toEqual(['S3','S18','S19','S20','S5']);
    const like = esito([4],{S18:1,S19:0,S20:0});
    expect([like.consiglio.length,like.osservare.map(a => a.id)]).toEqual([0,['offese-fatte']]);
    for (const r of [{S18:1,S19:1},{S18:1,S20:1}]) {
      expect(esito([4],r).consiglio.map(a => a.destinatari)).toEqual([['scuola']]);
    }
    expect(esito([4],{S18:0,S19:1,S20:1}).consiglio.length).toBe(0);
    expect(esito([4],{S3:1,S18:1,S19:1}).consiglio.map(a => a.id)).toEqual(['cyberbullismo','offese-fatte']);
  });
  it('l’aspetto da solo si osserva; se cambia il modo di mangiare consigliamo subito il pediatra', () => {
    expect(chiedi([7],{S21:1}).map(d => d.id)).toEqual(['S6','S21','S17']);
    expect(esito([7],{S21:1}).osservare.map(a => a.id)).toEqual(['salute-mentale']);
    expect(esito([7],{S21:1,S17:1}).consiglio.map(a => a.id)).toEqual(['salute-mentale']);
    expect(chiedi([7],{S21:1,S17:1}).map(d => d.id)).toContain('durata:salute-mentale');
  });
  it('il check dei genitori resta con le sue otto domande', () => {
    expect(CORE.domande_segnale.filter(d => !d.solo_missioni).map(d => d.id)).toEqual(['S1','S2','S3','S4','S5','S6','S7','S8']);
  });
  it('il promemoria riporta solo i «Sì» e le sottodomande, senza nomi', () => {
    const r = {S1:1,S2:0,T23:1,'durata:dipendenza':1,'frequenza:dipendenza':2};
    const d = chiedi([0],r);
    const p = promemoriaPediatra(CORE,d,r,valutaSentinelle(CORE,d,r).consiglio);
    expect(p.length).toBe(1);
    expect(p[0].titolo).toBe('Staccarsi dagli schermi');
    expect(p[0].righe.map(x => x.risposta)).toEqual(['Sì','Sì','Da qualche settimana','Quasi ogni giorno']);
  });
});

describe('Integrazioni dalla guida ai genitori', () => {
  it('tolleranza e serenità da soli entrano nelle domande', () => {
    expect(domandeSentinella(CORE,[0],{S1:1}).map(d => d.id)).toContain('S15');
    expect(domandeSentinella(CORE,[6],{S4:1}).map(d => d.id)).toContain('S16');
  });
  it('le due missioni nuove sono una tantum, senza missione madre, nella loro area', () => {
    for (const [id,area] of [[84,5],[85,4]]) {
      expect(unaTantum.has(id)).toBe(true);
      expect(parteDa(id)).toBe(-1);
      expect(aree[area].proposte.includes(id)).toBe(true);
      expect(id in abitudini).toBe(true);
    }
  });
  it('i segnali di uso problematico sono i sei della scheda', () => {
    expect(CORE.segnali.find(a => a.id === 'dipendenza')!.segnali.filter(s => !s.startsWith('R-')).sort()).toEqual(['S1','S10','S15','S2','S8','T23']);
  });
  it('ogni consiglio porta a contatti che esistono', () => {
    expect(CORE.approfondimenti_adulti!.consigli!.length).toBe(3);
    CORE.segnali.forEach(a => a.destinatari.forEach(d =>
      expect([...CORE.contatti_locali_tipi,...CORE.contatti_nazionali].some(c => c.id === d)).toBe(true)));
  });
});

describe('Nomi scelti dalla famiglia', () => {
  const nomi = ['Nonna Pina','Zoë','','D’Angelo','Jean-Luc','Łukasz','Ștefan','  anna  ','Maximiliano Augusto','李'];
  const puliti = ['Nonna Pina','Zoë','',"D'Angelo",'Jean-Luc','Lukasz','Stefan','Anna','Maximiliano',''];
  it('si puliscono e si rileggono identici', () => {
    expect(nomi.map(pulisciNome)).toEqual(puliti);
    expect(leggiNomi(scriviNomi(puliti.map(nome => ({nome}))),10)).toEqual(puliti);
    expect(leggiNomi('5AB',1)).toBeNull();
  });
  it('nome se c’è, altrimenti il ruolo', () => {
    expect(etichetteCasa([4,4,3,3],[{nome:'Sara'},{},{nome:'Leo'},{}])).toEqual(['Sara','Genitore','Leo','Figlio']);
    expect(etichetteCasa([4,4,3],[{},{},{}])).toEqual(['Genitore 1','Genitore 2','Figlio']);
  });
  it('stanno nel QR (RSA) anche con dieci persone, senza renderlo illeggibile', () => {
    const f = {inizio:new Date(2027,2,1).getTime(),tappe:12,temi:[0,1,2,3,4,5],medie:false,taglia:0,vela:0,serie:'G1A000',pagina:0,
      ruoli:Array<number>(10).fill(3),prima:senzaRegistro(10),regali:0,livelli:[0,0,0,0,0,0,0,0],fatte:Array.from({length:numeroMissioni},(_,i) => i),responsabili:{},
      gia:Object.keys(abitudini).map(Number),storico:Array.from({length:12},(_,w) => ({temi:[0,1,2,3,4,5],conteggi:Array.from({length:60},(_,k) => (k+w)%8)})),
      equipaggio:Array.from({length:10},(_,p) => ({...nuovoMarinaio(3,p),classe:4,nome:'Wwwwwwwwwww'+'abcdefghij'[p]}))};
    const codice = codiceSemplice(f);
    expect(codice.slice(0,4)).toBe('RSA-');
    expect(leggiSemplice(codice)?.equipaggio?.map(x => x.nome)).toEqual(f.equipaggio.map(x => x.nome));
    expect(matriceQr(codice).length <= 77).toBe(true);
    const uno = leggiSemplice(codiceSemplice({...f,ruoli:[4,3],prima:senzaRegistro(2),storico:[],equipaggio:[nuovoMarinaio(4,0),{...nuovoMarinaio(3,1),nome:'Leo'}]}));
    expect(uno?.equipaggio?.map(x => x.nome ?? '')).toEqual(['','Leo']);
  });
});

describe('Assistente', () => {
  const stato: StatoAssistente = {fase:'equipaggio',letti:0,aBordo:false,settimanaInCorso:false,senzaClasse:'',classeInVista:false,aree:0,
    domandeAdulti:false,consiglio:false,missioni:0,senzaIncarico:0,attesa:false,errore:false,settimanaFinita:false,
    scadenza:'lunedì 4 gennaio',pagineLette:false,foglioVuoto:false,regalo:false,livello:false,abitudiniPrima:false,consigli:0,daRipassare:false};
  const dice = (m:Partial<StatoAssistente>) => indicazione({...stato,...m});
  const fasi = ['equipaggio','sondaggio','consigliate','scelta','abitudini','missioni','proposta','attiva','scansione','verifica','bilancio','esito','livello','altro','trovate'];
  it('in ogni schermata dice una cosa breve e c’è sempre come proseguire', () => {
    for (const fase of fasi) for (const letti of [0,1,2]) for (const pieno of [0,1]) {
      const d = dice({fase,letti,aree:pieno,missioni:pieno,regalo:!!pieno})!;
      expect(d.testo.length <= 130).toBe(true);
      expect(!!d.bersaglio || !!d.azioni?.length || fase === 'attiva').toBe(true);
    }
  });
  it('la voce legge anche i pulsanti, senza simboli', () => {
    expect(daLeggere(dice({letti:1})!)).toBe('Chi partecipa? Con Aggiungi e Rimuovi mettete a bordo la vostra famiglia. Toccate: Ci siamo tutti.');
    expect(daLeggere(dice({fase:'missioni',missioni:3})!)).toContain('Tre missioni');
    expect(daLeggere(dice({fase:'attiva',attesa:true})!)).toBe('');
    for (const fase of fasi) for (const pieno of [0,1]) expect(/[«»→0-9]|PDF/.test(daLeggere(dice({fase,aree:pieno,missioni:pieno*4})!))).toBe(false);
  });
  it('ogni frase ha il suo file audio', () => {
    const frasi = tutteLeFrasi();
    expect(new Set(frasi.map(f => fileVoce('polpo',f))).size).toBe(frasi.length);
    // Se manca un audio il pulsante non compare: si avvisa senza bloccare la pubblicazione.
    const mancano = ['pappagallo','tartaruga','scimmia','polpo'].flatMap(a => frasi.filter(f => !ESISTE(fileVoce(a,f))).map(f => a+': '+f));
    if (mancano.length) console.warn('ATTENZIONE, da registrare con scripts/voci:\n'+mancano.join('\n'));
  });
  it('acceso o spento e animale restano nel QR, insieme ai regali', () => {
    const f = {inizio:new Date(2027,2,1).getTime(),tappe:16,temi:[0,14],medie:false,taglia:0,vela:0,serie:'G1A000',pagina:0,
      ruoli:[0,3],prima:senzaRegistro(2),livelli:[0,0,0,0,0,0,0,0],fatte:[2],responsabili:{}};
    for (const regali of [0,5,65535]) {
      for (const acceso of [true,false]) for (const animale of acceso ? [1,2,3,4] : [0,1,2,3,4]) {
        const letto = leggiSemplice(codiceSemplice({...f,regali,aiutante:{animale,acceso}}));
        expect([letto?.regali,letto?.aiutante]).toEqual([regali,{animale,acceso}]);
      }
      const senza = leggiSemplice(codiceSemplice({...f,regali}));
      expect([senza?.regali,senza?.aiutante]).toEqual([regali,undefined]);
    }
  });
  it('il questionario porta al consiglio e una missione non riuscita si rilegge', () => {
    expect(dice({fase:'sondaggio',letti:1})!.azioni![0].fai).toBe('consiglio');
    expect(dice({fase:'consigliate',consigli:2})!.azioni!.map(a => a.fai)).toEqual(['accetta','aree']);
    expect(dice({fase:'consigliate'})!.azioni!.map(a => a.fai)).toEqual(['aree']);
    expect(dice({fase:'bilancio',letti:1,daRipassare:true})!.bersaglio).toBe('.rispiega');
    expect(dice({fase:'bilancio',letti:2,daRipassare:true})!.bersaglio).toBe('.risposte');
  });
  it('nella pagina del consiglio delicato tace', () => expect(dice({fase:'aiuto'})).toBeNull());
  it('va avanti da solo quando la cosa è fatta', () => {
    expect(dice({letti:2,senzaClasse:'Figlio'})!.bersaglio).toContain('senza-classe');
    expect(dice({letti:2,senzaClasse:'Figlio',classeInVista:true})!.bersaglio).toBe('#classe');
    expect(dice({letti:2})!.azioni![0].fai).toBe('salpa');
    expect(dice({fase:'missioni'})!.azioni).toBe(undefined);
    expect(dice({fase:'missioni',missioni:1})!.azioni![0].fai).toBe('foglio');
  });
});

describe('Regole del gioco', () => {
  it('basta un ragazzo in difficoltà perché la missione non sia superata; sui genitori si soprassiede', () => {
    expect(superata(0,[7,7,7],[0,1,3])).toBe(true);
    expect(superata(0,[0,1,4],[0,1,3])).toBe(true);
    expect(superata(0,[7,7,7,2],[0,1,3,2])).toBe(false);
    expect(superata(0,[2,7],[0,1])).toBe(false);
  });
  it('spiega chi non ce l’ha fatta', () => {
    const nomi = ['Mamma','Papà','Figlio'];
    expect(motivoMissione(0,[7,7,2],[0,1,3],nomi)).toContain('Figlio (2 su 7)');
    expect(motivoMissione(0,[1,1,2],[0,1,3],nomi)).toContain('L’intera famiglia');
    expect(motivoMissione(0,[7,1,6],[0,1,3],nomi)).toContain('Superata!');
    expect(motivoMissione(14,[0,0,0],[0,1,3],nomi,1)).toContain('Papà');
  });
  it('si sale di livello con almeno il 70% delle missioni', () => {
    const cinque = aree[3].proposte;
    expect(cinque.length).toBe(5);
    expect(avanzamento(3,0,cinque.slice(0,3)).pronta).toBe(false);
    expect(avanzamento(3,0,cinque.slice(0,4)).pronta).toBe(true);
    expect(avanzamento(3,3,[]).pronta).toBe(false);
  });
  it('la stazione di ricarica genera la missione di ogni giorno e non si ripropone', () => {
    const prima = proposteArea(1,0,[]);
    expect(prima.includes(14) && !prima.includes(39)).toBe(true);
    const fatte = aggiungiFatte([],{temi:[14],conteggi:[0,1,0]},[0,1,3]);
    expect(fatte).toEqual([14]);
    const dopo = proposteArea(1,0,fatte);
    expect(dopo[0]).toBe(39);
    expect(dopo.includes(14)).toBe(false);
  });
  it('migliora solo l’avatar di chi ha rispettato gli impegni', () => {
    const s = {temi:[0,14],conteggi:[7,2,5, 0,1,0]};
    expect([0,1,2].map(p => haRispettato(p,s,3))).toEqual([true,false,true]);
    const sola = {temi:[14],conteggi:[0,1,0]};
    expect([0,1,2].map(p => haRispettato(p,sola,3,{14:1}))).toEqual([false,true,false]);
  });
  it('ogni missione ha un’area, un’isola e un livello', () => {
    expect(aree.length).toBe(isole.length);
    missioni.forEach((_,id) => expect(aree.some((_,a) => missioniArea(a).includes(id))).toBe(true));
    Object.entries(generate).forEach(([madre,figlia]) => {
      expect(unaTantum.has(Number(madre)) && !unaTantum.has(figlia)).toBe(true);
      expect(areaDi(figlia)).toBe(areaDi(Number(madre)));
    });
  });
});

describe('Questionario iniziale e consiglio', () => {
  it('ogni missione dice cosa si fa e quando si segna', () => {
    expect(comeSiFa.length).toBe(numeroMissioni);
    missioni.forEach(m => {
      expect(m.piena.length >= 40 && m.piena.length <= 155 && /[.?]$/.test(m.piena)).toBe(true);
      expect(m.cerchio.length >= 15 && m.cerchio.length <= 95 && !m.cerchio.endsWith('.')).toBe(true);
    });
  });
  it('le quattordici voci sono missioni di partenza, con un’abitudine da segnare', () => {
    expect(vociEssenziali.length).toBe(14);
    expect(new Set(vociEssenziali.map(v => v.id)).size).toBe(14);
    vociEssenziali.forEach(v => {
      expect(v.id in abitudini).toBe(true);
      expect(aree[areaDi(v.id)].proposte.includes(v.id)).toBe(true);
    });
  });
  it('nessuna abitudine è il doppione di un’altra', () => {
    const vuote = new Set('ogni giorno durante sempre abbiamo insieme quando prima'.split(' '));
    const radici = (t:string) => new Set((t.toLowerCase().match(/[a-zàèéìòù]{4,}/g) ?? []).filter(p => !vuote.has(p)).map(p => p.slice(0,5)));
    const voci = Object.values(abitudini).map(radici);
    voci.forEach((a,i) => voci.slice(i+1).forEach(b => {
      const comuni = [...a].filter(p => b.has(p)).length;
      expect(comuni/(a.size+b.size-comuni) < 0.5).toBe(true);
    }));
  });
  it('ogni area parte avanti grazie al questionario', () => {
    const tutto = vociEssenziali.map(v => v.id);
    aree.forEach((_,a) => expect(avanzamento(a,0,[],tutto).vostre > 0).toBe(true));
  });
  it('consiglia una cosa da sistemare e una di ogni giorno, poi solo ciò che manca', () => {
    expect(consigliate([],[]).map(v => v.id)).toEqual([14,8]);
    expect(consigliate([14],[]).map(v => v.id)).toEqual([88,1]);
    expect(consigliate([88,87,13,7,11,84,3],[14,1,8,0,86]).map(v => v.id)).toEqual([10]);
    expect(consigliate([88,87,13,7,11,84,3,10],[14,1,8,0,86]).map(v => v.id)).toEqual([35]);
    expect(consigliate(vociEssenziali.map(v => v.id),[])).toEqual([]);
    const una = consigliate([],[])[0].id;
    expect(unaTantum.has(una)).toBe(true);
  });
  it('se gli adulti non ce la fanno lo dicono i ragazzi, che non ci rimettono', () => {
    const nomi = ['Mamma','Figlio'];
    expect(motivoMissione(8,[7,2],[0,3],nomi)).toContain('tocca agli adulti');
    expect(motivoMissione(8,[7,5],[0,3],nomi)).toContain('Superata!');
    const s = {temi:[8],conteggi:[1,2]};
    expect([0,1].map(p => haRispettato(p,s,2,{},[0,3]))).toEqual([false,true]);
    expect(haRispettato(1,{temi:[8],conteggi:[0,0]},2,{},[0,3])).toBe(false);
  });
});
