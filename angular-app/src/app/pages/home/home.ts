import { ChangeDetectorRef, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DataService, AppData } from '../../services/data.service';
import { RottaCoreService, cercaParoleSegnale } from '../../rotta/core';

import { FoglioSemplice, leggiSemplice, senzaRegistro } from '../../rotta/codici';
import { qrMissioni, schemaMissioni } from '../../rotta/diario-layout';

const temi = [
  {
    titolo: 'Mangiare senza telefoni', missione: 'A cena ci siamo tutti',
    regola: 'PASTI SENZA SCHERMI', cerca: /cen[ae]|pranz|tavol|past[oi]|colazione/,
    simbolo: 'M4 3v6a3 3 0 0 0 6 0V3M7 3v18M19 21V3c-3 1-5 5-5 10h5',
    piena: 'Prima di sederci a cena, lasciamo tutti i telefoni in un cestino, anche quelli degli adulti. Li riprendiamo dopo aver sparecchiato.',
    breve: 'Per una cena, mettiamo i telefoni di tutti in un cestino per i primi dieci minuti.',
    minima: 'Scegliamo un pasto e lasciamo i telefoni lontani per il tempo di un racconto.',
    piccoli: 'A turno, raccontiamo la cosa più buffa della giornata. Chi inizia domani?',
    grandi: 'Ognuno porta a tavola una domanda che non cominci con «Come è andata a scuola?».'
  },
  {
    titolo: 'Dormire più tranquilli', missione: 'Buonanotte, schermi',
    regola: 'SPEGNIMENTO SERALE', cerca: /dorm|nott|sonno|lett[o]|sera|sveglia/,
    simbolo: 'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11ZM17 2v6m-3-3h6',
    piena: 'Un’ora prima di dormire, spegniamo gli schermi e lasciamo i dispositivi in carica fuori dalle camere.',
    breve: 'Stasera prepariamo una stazione di ricarica fuori dalle camere e portiamoci i telefoni prima di dormire.',
    minima: 'Scegliamo insieme il posto fuori dalla camera dove lasciare il telefono per la notte.',
    piccoli: 'Inventiamo una storia: io inizio con una frase e tu aggiungi la prossima.',
    grandi: 'Scegliamo un libro o due canzoni da ascoltare a luci basse, senza guardare lo schermo.'
  },
  {
    titolo: 'Litigare meno per i videogiochi', missione: 'Un finale deciso insieme',
    regola: "STOP SE C'È NERVOSISMO", cerca: /gioch|gioc[oa]|gaming|playstation|xbox|litig|rabbia|console|fortnite/,
    simbolo: 'M8 6h8q4 0 5 5l1 6q-1 4-5 1l-2-2H9l-2 2q-4 3-5-1l1-6q1-5 5-5ZM6 11h4m-2-2v4m7-1h.1M18 10h.1',
    piena: 'Prima di giocare decidiamo insieme quando fermarci. Poco prima della fine ci avvisiamo e non iniziamo una nuova partita.',
    breve: 'Proviamo una volta: prima di accendere scegliamo insieme quale sarà l’ultima partita.',
    minima: 'Prima della prossima partita chiediamo: «Dove si può salvare senza perdere i progressi?»',
    piccoli: 'Disegniamo un biglietto «ultima partita» da mostrare con calma, senza urlare.',
    grandi: 'Facciamoci spiegare cosa succede ai compagni di squadra se qualcuno lascia una partita a metà.'
  },
  {
    titolo: 'Fare i compiti senza distrazioni', missione: 'Spazio per concentrarsi',
    regola: 'STUDIO SENZA DISTRAZIONI', cerca: /studi|compit|scuol|concentr|distraz|notific/,
    simbolo: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    piena: 'Prima dei compiti scegliamo un intervallo senza notifiche. Teniamo a portata di mano solo ciò che serve per studiare. Anche gli adulti silenziano il telefono.',
    breve: 'Scegliamo un esercizio e teniamo i telefoni lontani fino alla fine. Poi facciamo una pausa.',
    minima: 'Prima di iniziare, spegniamo insieme le notifiche di una sola app.',
    piccoli: 'Disegniamo il cartello «Sto pensando» e mettiamolo sulla scrivania durante il primo esercizio.',
    grandi: 'Ognuno sceglie una distrazione da togliere dalla scrivania. Dopo, confrontiamo cosa ha aiutato.'
  },
  {
    titolo: 'Passare più tempo insieme', missione: 'Una pausa tutta nostra',
    regola: 'TEMPO PER I PASSATEMPI', cerca: /insieme|uscir|uscit|amic|sol[oa]|sport|aperto|passeg|noia/,
    simbolo: 'M12 2 5 12h3l-5 6h18l-5-6h3L12 2Zm0 16v4',
    piena: 'Ritagliamoci un quarto d’ora dopo cena senza schermi. A turno scegliamo cosa fare insieme.',
    breve: 'Scegliamo una sera per una passeggiata o un gioco da tavolo. Telefoni in tasca e silenziosi.',
    minima: 'Facciamo insieme una cosa di cinque minuti, lasciando i telefoni in un’altra stanza.',
    piccoli: 'Facciamo una caccia ai colori: troviamo tre oggetti blu e inventiamo una storia che li unisca.',
    grandi: 'Scegliamo un posto del quartiere che vorremmo far vedere a un amico e andiamoci insieme.'
  },
  {
    titolo: 'Parlare di quello che succede online', missione: 'Prima ascolto, poi ti racconto',
    regola: 'DIALOGO APERTO', cerca: /social|chat|video|parl|rete|messagg|onlin|internet|tiktok/,
    simbolo: 'M20 11a8 8 0 0 1-8 8H9l-6 3 1-6a8 8 0 1 1 16-5ZM8 11h.1m4 0h.1m4 0h.1',
    piena: 'A turno raccontiamo qualcosa che abbiamo visto online. Ascoltiamo senza interrompere e chiediamo prima di dare consigli. Si può anche passare.',
    breve: 'Iniziamo noi adulti raccontando una cosa che ci ha sorpreso online. Lasciamo ai ragazzi la scelta di rispondere.',
    minima: 'Diciamo semplicemente: «Se online qualcosa ti mette a disagio puoi parlarne con me. Ti ascolto».',
    piccoli: 'Inventiamo un personaggio che ha visto qualcosa di strano in un video. A chi potrebbe chiedere aiuto?',
    grandi: 'Chiediamo: «Cosa vorresti che capissi meglio del tempo che passi online?» Poi lasciamo spazio alla risposta.'
  }
];

const isole = ['Porto delle vele', 'Baia dei delfini', 'Isola dei pini', 'Cala delle stelle', 'Faro delle storie'];
const sorprese = [
  'Piegate una barchetta di carta e datele un nome insieme.',
  'Inventate un saluto segreto che solo la vostra famiglia conosce.',
  'Fate un picnic in salotto con un telo e una merenda.',
  'Cercate nel cielo una costellazione e inventatele un nome.',
  'Disegnate una mappa dei vostri posti preferiti e scegliete la prossima gita.'
];
const chiave = 'pcto:semplice:v1';
type Fase = 'scelta' | 'altro' | 'aiuto' | 'eta' | 'ritmo' | 'proposta' | 'attiva' | 'bilancio' | 'esito' | 'scansione' | 'verifica';
type Esito = 'facile' | 'cosi' | 'difficile';
interface Missione {
  tema: number; // compatibilità con la prima versione
  temi?: number[];
  prima?: number[];
  segni?: number[];
  medie: boolean;
  taglia: number;
  inizio: number;
  esito?: Esito;
}
interface Viaggio {
  tappe: number;
  vela: number;
  attiva?: Missione;
}
function riprendi(): Viaggio {
  try {
    const v: Viaggio = JSON.parse(localStorage.getItem(chiave) || 'null');
    const a = v?.attiva;
    if (v && Number.isSafeInteger(v.tappe) && v.tappe >= 0 && [0,1,2].includes(v.vela) &&
      (!a || (Number.isInteger(a.tema) && temi[a.tema] && [0,1,2].includes(a.taglia) &&
      Number.isFinite(a.inizio) &&
      (!a.temi || (Array.isArray(a.temi) && a.temi.length && a.temi.every((t,i) => Number.isInteger(t) && temi[t] && (!i || t > a.temi![i-1])))) &&
      [a.prima,a.segni].every(r => !r || (Array.isArray(r) && r.length === 6 && r.every(n => Number.isInteger(n) && n >= -1 && n <= 127))) && (!a.esito || ['facile','cosi','difficile'].includes(a.esito))))) return v;
  } catch { /* Non leggere altri dati del sito se la memoria locale è indisponibile. */ }
  return {tappe:0, vela:0};
}

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  private readonly dati = inject(DataService);
  private readonly core = inject(RottaCoreService);
  readonly catalogo = signal<AppData | null>(null);
  readonly temi = temi;
  readonly colori = ['#e95a36','#187d77','#60469d'];
  readonly vele = ['Corallo','Smeraldo','Viola'];
  viaggio = riprendi();
  fase: Fase = this.viaggio.attiva?.esito ? 'esito' : this.viaggio.attiva ? 'attiva' : 'scelta';
  private readonly vista = inject(ChangeDetectorRef);
  lettura?: FoglioSemplice;
  segni = senzaRegistro();
  giorni: string[] = [];
  daFoto = false;
  bozza: Missione = {tema:0, temi:[], medie:false, taglia:0, inizio:0};
  attesa = false;
  avviso = '';
  volatile = false;
  conferma = false;
  private readonly sicurezza = this.core.carica().catch(() => null);

  constructor() {
    this.dati.getAppData().then(({data}) => this.catalogo.set(data)).catch(() => this.catalogo.set(null));
  }

  get corrente() {
    return ['attiva','bilancio','esito'].includes(this.fase) && this.viaggio.attiva ? this.viaggio.attiva : this.bozza;
  }
  get selezione() { return this.bozza.temi ?? [this.bozza.tema]; }
  get schede() {
    const m = this.corrente;
    const catalogo = this.catalogo();
    return (m.temi ?? [m.tema]).map(i => {
      const t = temi[i];
      return {
        i, titolo:t.missione, gesto:[t.piena,t.breve,t.minima][m.taglia],
        idea:m.medie ? t.grandi : t.piccoli,
        fonte:catalogo?.rules[t.regola],
        idee:Object.values(catalogo?.activities || {}).filter(a => a.regola === t.regola && !/gara|patto/i.test(a.nome))
      };
    });
  }
  get isola() { return isole[this.viaggio.tappe % isole.length]; }
  get sorpresa() { return sorprese[(this.viaggio.tappe - 1 + sorprese.length) % sorprese.length]; }
  get data() {
    const giorno = new Date(this.corrente.inizio);
    giorno.setDate(giorno.getDate()+7);
    return giorno;
  }
  get scadenza() {
    return this.data.toLocaleDateString('it-IT', {weekday:'long', day:'numeric', month:'long'});
  }
  get pronta() { return Date.now() >= this.data.getTime(); }
  vai(fase: Fase) {
    this.fase = fase;
    this.vista.markForCheck();
    this.avviso = '';
    this.conferma = false;
    requestAnimationFrame(() => {
      document.querySelector<HTMLElement>('app-home h1')?.focus({preventScroll: true});
      window.scrollTo({top:0, behavior:'instant'});
    });
  }
  scegli(i: number) {
    const scelte = this.selezione.includes(i) ? this.selezione.filter(n => n !== i) : [...this.selezione,i].sort();
    this.bozza = {...this.bozza, temi:scelte, tema:scelte[0] ?? 0};
  }
  modifica() {
    const m = this.viaggio.attiva!;
    this.bozza = {...m, temi:m.temi ?? [m.tema]};
    this.vai('scelta');
  }
  async cerca(frase: string) {
    const testo = frase.trim().toLowerCase();
    if (!testo || this.attesa) return;
    this.attesa = true;
    const core = await this.sicurezza;
    this.attesa = false;
    if (this.fase !== 'altro') return;
    if (!core || cercaParoleSegnale(core,[testo]).length || /ricatt|minacc|bullism|suicid|adesc|autoles|morire|foto intim|farmi male|farsi male|fa male|ferirsi/.test(testo)) {
      this.vai('aiuto');
      return;
    }
    const indice = temi.findIndex(t => t.cerca.test(testo));
    this.vista.markForCheck();
    if (indice >= 0) {
      if (!this.selezione.includes(indice)) this.scegli(indice);
      this.vai('scelta');
    }
    else this.avviso = 'Non ho trovato una corrispondenza. Scegli il tema più vicino o prova il questionario facoltativo.';
  }
  proponi(taglia: number) {
    this.bozza.taglia = taglia;
    this.vai('proposta');
  }
  private salva(viaggio: Viaggio) {
    this.viaggio = viaggio;
    try {
      localStorage.setItem(chiave, JSON.stringify(viaggio));
      this.volatile = false;
    } catch { this.volatile = true; }
  }
  accetta() {
    if (!this.selezione.length) return;
    const m = this.viaggio.attiva;
    const prima = (m?.esito ? m.segni : m?.prima) ?? senzaRegistro();
    const oggi = new Date().setHours(0,0,0,0);
    const prossima = new Date(m?.inizio ?? oggi);
    if (m?.esito) prossima.setDate(prossima.getDate()+7);
    const inizio = m ? (m.esito ? Math.max(oggi,prossima.setHours(0,0,0,0)) : m.inizio) : oggi;
    this.salva({...this.viaggio, attiva:{...this.bozza, prima, inizio, esito:undefined, segni:undefined}});
    this.vai('attiva');
    this.stampa();
  }
  get foglio(): FoglioSemplice {
    const m = this.viaggio.attiva!;
    return {temi:m.temi ?? [m.tema], medie:m.medie, taglia:m.taglia, inizio:m.inizio,
      prima:m.prima ?? senzaRegistro(), tappe:this.viaggio.tappe, vela:this.viaggio.vela};
  }
  async stampa() {
    this.avviso = '';
    this.attesa = true;
    const foglio = this.foglio;
    const schede = this.schede;
    try {
      const { stampaMissioni } = await import('../../rotta/stampe');
      stampaMissioni(foglio, schede);
    } catch {
      this.avviso = 'Non riesco a creare il PDF. Riprova o compila la settimana a mano.';
    } finally {
      this.attesa = false;
      this.vista.markForCheck();
    }
  }
  async leggiFoto(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file || this.attesa) return;
    this.avviso = '';
    this.attesa = true;
    try {
      const { leggiFotoDiario, chiaveCerchio } = await import('../../rotta/omr');
      const lettura = await leggiFotoDiario(file,schemaMissioni(),qrMissioni);
      if (this.fase !== 'scansione') return;
      const f = leggiSemplice(lettura.qr ?? '');
      if (!f) throw new Error();
      this.verifica(f,true);
      f.temi.forEach((i,riga) => {
        for (let g = 0; g < 7; g++) {
          if (lettura.pieni.has(chiaveCerchio(String(riga),0,g))) this.cambia(i,g);
        }
      });
    } catch {
      if (this.fase === 'scansione') this.avviso = 'Non leggo il foglio. Riprova in buona luce, con il QR in alto a destra e i quattro quadrati visibili, oppure usa il codice in basso.';
    } finally {
      this.attesa = false;
      this.vista.markForCheck();
    }
  }
  daCodice(codice:string) {
    const f = leggiSemplice(codice);
    if (f) this.verifica(f);
    else this.avviso = 'Controlla il codice in fondo alla pagina, compresi i trattini.';
  }
  verifica(f:FoglioSemplice, foto = false) {
    this.lettura = f;
    this.daFoto = foto;
    this.segni = senzaRegistro();
    for (const i of f.temi) this.segni[i] = !foto && f.inizio === this.viaggio.attiva?.inizio ? Math.max(0,this.viaggio.attiva.segni?.[i] ?? 0) : 0;
    this.giorni = Array.from({length:7}, (_,i) => {
      const d = new Date(f.inizio);
      d.setDate(d.getDate()+i);
      return d.toLocaleDateString('it-IT',{weekday:'short',day:'numeric'});
    });
    this.vai('verifica');
  }
  dataFoglio(f:FoglioSemplice) {
    return new Date(f.inizio).toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'});
  }
  pieno(i:number,g:number) { return !!(this.segni[i] & (1 << g)); }
  cambia(i:number,g:number) { this.segni[i] ^= 1 << g; }
  conta(n:number) { return n.toString(2).split('1').length - 1; }
  confermaFoglio() {
    const {tappe,vela,...m} = this.lettura!;
    this.salva({tappe,vela,attiva:{...m,tema:m.temi[0],segni:[...this.segni]}});
    this.vai('bilancio');
  }
  rispondi(esito: Esito) {
    const attiva = this.viaggio.attiva;
    if (!attiva || attiva.esito) return;
    this.salva({...this.viaggio, tappe:this.viaggio.tappe + 1, attiva:{...attiva, esito}});
    this.vai('esito');
  }
  riprova(riduci: boolean) {
    const attiva = this.viaggio.attiva!;
    this.bozza = {...attiva, taglia: Math.min(2,attiva.taglia + Number(riduci)), esito:undefined};
    this.vai('proposta');
  }
  torna() {
    this.vai(this.viaggio.attiva?.esito ? 'esito' : this.viaggio.attiva ? 'attiva' : 'scelta');
  }
  colora(vela: number) { this.salva({...this.viaggio,vela}); }
  cancella() {
    try { localStorage.removeItem(chiave); } catch { this.volatile = true; }
    this.bozza = {tema:0,temi:[],medie:false,taglia:0,inizio:0};
    this.lettura = undefined;
    this.segni = senzaRegistro();
    this.viaggio = {tappe:0,vela:0};
    this.vai('scelta');
  }
}
