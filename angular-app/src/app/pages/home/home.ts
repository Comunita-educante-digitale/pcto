import { ChangeDetectorRef, Component, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RdAvatar } from '../../rotta/avatar';
import { RdBarca } from '../../rotta/barca';
import { RdMedaglia } from '../../rotta/medaglia';
import { RdNavigazione, ScoglioSettimana } from '../../rotta/navigazione';
import { DataService, AppData } from '../../services/data.service';
import { RottaCoreService, cercaParoleSegnale } from '../../rotta/core';

import { FoglioSemplice, regaliBarca, contaRegali, SettimanaPassata, Totale, comprimiStorico, leggiSemplice, senzaRegistro, maxCasa, ruoliCasa, rigaCasa, etichetteCasa, pagineCasa, codiceSemplice } from '../../rotta/codici';
import { qrMissioni, schemaCasa, geometriaCasa } from '../../rotta/diario-layout';
import { Aspetto, Marinaio, gradi, grado, nuovoMarinaio, opzioniAspetto, puntiMassimi, stili } from '../../rotta/equipaggio';
import { aree, areeDaCategoria, areaDi, generate, isole, missioniArea, parteDa, temi, unaTantum } from '../../rotta/missioni';
import { aggiungiFatte, avanzamento, haRispettato, motivoMissione, nate, pezzoBarca, proposteArea, quotaMissioneCasa, statoMare } from '../../rotta/gioco';
const sorprese = [
  'Piegate una barchetta di carta e datele un nome insieme.',
  'Inventate un saluto segreto che solo la vostra famiglia conosce.',
  'Fate un picnic in salotto con un telo e una merenda.',
  'Cercate nel cielo una costellazione e inventatele un nome.',
  'Disegnate una mappa dei vostri posti preferiti e scegliete la prossima gita.'
];
type Fase = 'equipaggio' | 'livello' | 'scelta' | 'missioni' | 'altro' | 'trovate' | 'aiuto' | 'eta' | 'proposta' | 'attiva' | 'bilancio' | 'esito' | 'scansione' | 'verifica';
type Esito = 'facile' | 'cosi' | 'difficile';
interface Missione {
  tema: number; // compatibilità con la prima versione
  temi?: number[];
  storico?: SettimanaPassata[];
  totale?: Totale;
  segni?: number[];
  ruoli?: number[];
  serie?: string;
  equipaggio?: Marinaio[];
  /** Missione una tantum → chi ha detto «Lo faccio io» (posto nell'equipaggio). */
  responsabili?: Record<number,number>;
  /** Missioni fatte e punti prima di chiudere la settimana: servono alla copia compilata. */
  apertura?: {fatte:number[]; punti:number[]};
  medie: boolean;
  taglia: number;
  inizio: number;
  esito?: Esito;
}
interface Viaggio {
  tappe: number;
  vela: number;
  regali?: number;
  /** Livello raggiunto in ogni area. */
  livelli: number[];
  /** Missioni superate almeno una volta. */
  fatte: number[];
  attiva?: Missione;
}
const nuovoViaggio = (): Viaggio => ({tappe:0,vela:0,regali:0,livelli:aree.map(() => 0),fatte:[]});
const equipaggioIniziale = () => [0,1,3].map(nuovoMarinaio);
@Component({
  selector: 'app-home',
  imports: [NgTemplateOutlet, RouterLink, RdAvatar, RdBarca, RdMedaglia, RdNavigazione],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class Home {
  private readonly dati = inject(DataService);
  private readonly core = inject(RottaCoreService);
  readonly catalogo = signal<AppData | null>(null);
  readonly temi = temi;
  readonly aree = aree;
  readonly unaTantum = unaTantum;
  ambiti: number[] = [];
  filtro = -1;

  get proposte() {
    const gruppi = this.filtro < 0 ? this.ambiti : [this.filtro];
    return [...new Set(gruppi.flatMap(a => proposteArea(a,this.viaggio.livelli[a],this.viaggio.fatte)))];
  }
  /** Una tantum già fatte nelle aree aperte: non si ripropongono, ma si vedono. */
  get giaABordo() {
    const gruppi = this.filtro < 0 ? this.ambiti : [this.filtro];
    return this.viaggio.fatte.filter(id => unaTantum.has(id) && gruppi.includes(areaDi(id)));
  }
  /** Da dove nasce una missione: da una una tantum completata o da una del livello precedente. */
  origine(id:number) {
    const madre = parteDa(id);
    if (madre < 0) return '';
    const nome = `«${temi[madre].missione}»`;
    if (generate[madre] === id) return `✨ Nata da ${nome}, che avete già fatto`;
    return this.viaggio.fatte.includes(madre) ? `Parte da ${nome}, che avete già superato` : `Prima, se volete, provate ${nome}`;
  }
  alternaArea(i:number) {
    this.ambiti = this.ambiti.includes(i) ? this.ambiti.filter(x => x !== i) : [...this.ambiti,i];
    this.filtro = -1;
  }
  apriMissioni() {
    this.filtro = -1;
    const temi = this.selezione.filter(i => this.proposte.includes(i));
    this.bozza = {...this.bozza,temi,tema:temi[0] ?? 0};
    this.vai('missioni');
  }
  readonly colori = ['#e95a36','#187d77','#60469d'];
  readonly vele = ['Corallo','Smeraldo','Viola'];
  viaggio = nuovoViaggio();
  readonly regaliBarca = regaliBarca;
  regaloSettimana = -1;
  fase: Fase = 'equipaggio';
  private readonly vista = inject(ChangeDetectorRef);
  readonly ruoliCasa = ruoliCasa;
  readonly limiteCasa = maxCasa;
  readonly rigaCasa = rigaCasa;
  readonly etichette = etichetteCasa;
  equipaggio: Marinaio[] = equipaggioIniziale();
  /** Vero dopo «Salpiamo»: l'equipaggio non viene più chiesto all'inizio. */
  aBordo = false;
  scelto = 0;
  readonly grado = grado;
  readonly stili = stili;
  readonly vociAspetto: {chiave:keyof Aspetto; nome:string}[] = [
    {chiave:'pelle',nome:'Pelle'},{chiave:'stile',nome:'Capelli'},{chiave:'colore',nome:'Colore'},{chiave:'maglia',nome:'Maglia'}
  ];
  get gruppo() { return this.equipaggio.map(m => m.ruolo); }
  /** Prossimo accessorio che l'avatar può vincere, se ce n'è ancora uno. */
  premioDopo(punti:number) { return gradi.find(g => g.punti > punti); }
  /** Aggiorna una persona; se l'equipaggio è quello della settimana in corso, anche lì. */
  aggiorna(p:number, modifica:Partial<Marinaio>) {
    const stessa = this.stessaCasa && !('ruolo' in modifica);
    this.equipaggio = this.equipaggio.map((m,i) => i === p ? {...m,...modifica} : m);
    const attiva = this.viaggio.attiva;
    if (stessa && attiva) this.salva({...this.viaggio,attiva:{...attiva,equipaggio:this.equipaggio}});
  }
  prossimo(p:number, chiave:keyof Aspetto) {
    this.aggiorna(p,{[chiave]:(this.equipaggio[p][chiave]+1) % opzioniAspetto[chiave]});
  }
  aCaso(p:number) {
    const caso = (n:number) => Math.floor(Math.random()*n);
    this.aggiorna(p,{pelle:caso(opzioniAspetto.pelle),stile:caso(opzioniAspetto.stile),
      colore:caso(opzioniAspetto.colore),maglia:caso(opzioniAspetto.maglia)});
  }
  imbarca() {
    this.equipaggio = [...this.equipaggio,nuovoMarinaio(10,this.equipaggio.length)];
    this.scelto = this.equipaggio.length-1;
  }
  sbarca(p:number) {
    this.equipaggio = this.equipaggio.filter((_,i) => i !== p);
    this.scelto = Math.min(this.scelto,this.equipaggio.length-1);
    // Gli incarichi seguono le persone: chi viene dopo scala di un posto.
    const incarichi = Object.entries(this.bozza.responsabili ?? {}).filter(([,chi]) => chi !== p);
    this.bozza = {...this.bozza,responsabili:Object.fromEntries(incarichi.map(([id,chi]) => [id,chi > p ? chi-1 : chi]))};
  }
  salpa() {
    this.aBordo = true;
    this.vai(this.selezione.length ? 'proposta' : 'scelta');
  }
  /** «Lo faccio io»: un secondo tocco sulla stessa persona toglie l'incarico. */
  incarica(m:{responsabili?:Record<number,number>}, id:number, chi:number) {
    const {[id]:attuale, ...altri} = m.responsabili ?? {};
    m.responsabili = attuale === chi || chi < 0 ? altri : {...altri,[id]:chi};
  }
  lette = new Set<number>();
  get pagine() { return pagineCasa(this.selezione,this.gruppo.length).length; }
  get totali() { return this.lettura?.ruoli ? geometriaCasa(this.lettura).pagine : 1; }
  get stessaCasa() {
    return this.gruppo.join(',') === this.viaggio.attiva?.ruoli?.join(',');
  }
  cambiaGruppo() {
    const m = this.viaggio.attiva!;
    this.bozza = {...m,temi:m.temi ?? [m.tema]};
    this.vai('proposta');
  }
  lettura?: FoglioSemplice;
  segni = senzaRegistro();
  giorni: string[] = [];
  daFoto = false;
  bozza: Missione = {tema:0, temi:[], medie:false, taglia:0, inizio:0};
  attesa = false;
  avviso = '';
  formato: 'word'|'pdf' = 'pdf';
  conferma = false;
  private readonly sicurezza = this.core.carica().catch(() => null);

  constructor() {
    this.dati.getAppData().then(({data}) => this.catalogo.set(data)).catch(() => this.catalogo.set(null));
  }

  get corrente() {
    return ['attiva','bilancio','esito'].includes(this.fase) && this.viaggio.attiva ? this.viaggio.attiva : this.bozza;
  }
  get selezione() { return this.bozza.temi ?? [this.bozza.tema]; }
  scheda(i:number, m: Missione = this.bozza) {
    const t = temi[i];
    const catalogo = this.catalogo();
    const idee = Object.values(catalogo?.activities ?? {}).filter(a => a.regola === t.regola);
    const domande = (catalogo?.testQuestions ?? []).filter(q => q.se_si === t.regola || q.se_no === t.regola);
    const fonte = catalogo?.rules[t.regola];
    let gesto = t.piena;
    let idea = '';
    if ('attivita' in t) {
      const attivita = idee.find(a => a.nome === t.attivita);
      if (attivita?.descrizione && attivita.descrizione.length <= 125) gesto = attivita.descrizione;
      if (m.taglia === 1 && !/^una volta/i.test(gesto)) {
        gesto = 'Una volta questa settimana: ' + gesto.charAt(0).toLowerCase() + gesto.slice(1);
      }
      if (m.taglia === 2) gesto = t.minima;
      idea = m.medie ? 'Lasciamo decidere ai ragazzi come organizzarsi. Cosa serve da noi adulti?' : 'Facciamo vedere come si fa e poi proviamo insieme.';
    } else {
      gesto = [t.piena,t.breve,t.minima][m.taglia];
      idea = m.medie ? t.grandi : t.piccoli;
    }
    return {i,titolo:t.missione,gesto,idea,fonte,idee,domande,una:unaTantum.has(i)};
  }
  get schede() {
    const m = this.corrente;
    return (m.temi ?? [m.tema]).map(i => this.scheda(i,m));
  }
  /** Missioni della settimana in corso o, se non c'è, quelle che si stanno scegliendo. */
  private get missioniRotta() {
    const m = this.viaggio.attiva;
    return m ? (m.temi ?? [m.tema]) : this.selezione;
  }
  /** Area più rappresentata tra le missioni (a parità vince la prima scelta). */
  get areaIsola() {
    const conteggi = new Map<number,number>();
    for (const id of this.missioniRotta) conteggi.set(areaDi(id), (conteggi.get(areaDi(id)) ?? 0) + 1);
    let migliore = -1;
    for (const [area,n] of conteggi) if (migliore < 0 || n > conteggi.get(migliore)!) migliore = area;
    return migliore < 0 ? this.viaggio.tappe % isole.length : migliore;
  }
  get isola() { return isole[this.areaIsola].nome; }
  /** La barca cresce con le aree: un pezzo nuovo per ogni passaggio di livello. */
  get miglioramenti() { return this.viaggio.livelli.reduce((t,l) => t+l,0); }
  readonly pezzoBarca = pezzoBarca;
  avanti(a:number) { return avanzamento(a,this.viaggio.livelli[a],this.viaggio.fatte); }
  get areePronte() { return aree.map((_,a) => a).filter(a => this.avanti(a).pronta); }
  areaLivello = 0;
  passaLivello(a:number) {
    if (!this.avanti(a).pronta) return;
    if (this.fase === 'esito') this.preparaBozza();
    this.salva({...this.viaggio,livelli:this.viaggio.livelli.map((l,i) => i === a ? l+1 : l)});
    this.areaLivello = a;
    this.vai('livello');
  }
  /** Dalla festa per il nuovo livello alle missioni dell'area. */
  nuoveMissioni() {
    this.ambiti = [...new Set([this.areaLivello,...this.selezione.map(areaDi)])];
    this.vai('missioni');
    this.filtro = this.areaLivello;
  }
  /** Esito delle missioni della settimana registrata, area per area. */
  segniArea(a:number) {
    const segni = this.missioniRotta.filter(id => missioniArea(a).includes(id)).map(id => this.segnoMissione(id));
    return {riuscite:segni.filter(s => s === 'medaglia').length,daRifare:segni.filter(s => s === 'teschio').length};
  }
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
    if (fase === 'scansione' && this.fase !== 'scansione') this.azzeraFoto();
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
    if (!this.selezione.includes(i) && this.selezione.length >= 6) return;
    const scelte = this.selezione.includes(i) ? this.selezione.filter(n => n !== i) : [...this.selezione,i].sort((a,b) => a-b);
    this.bozza = {...this.bozza, temi:scelte, tema:scelte[0] ?? 0};
  }
  rivedi() {
    this.filtro = -1;
    if (!this.ambiti.length || !this.selezione.every(i => this.proposte.includes(i))) {
      this.ambiti = [...new Set([...this.ambiti,...this.selezione.map(areaDi)])];
    }
    this.vai('missioni');
  }
  modifica() {
    this.preparaBozza();
    this.ambiti = [...new Set(this.selezione.map(areaDi))];
    this.filtro = -1;
    this.vai('scelta');
  }
  /** Parte dalle missioni della settimana in corso o appena chiusa. */
  private preparaBozza() {
    const m = this.viaggio.attiva!;
    const temi = this.prossime(m);
    this.bozza = {...m,temi,tema:temi[0] ?? 0};
    if (m.esito) this.bozza = {...this.bozza,esito:undefined,responsabili:{}};
  }
  /** Missioni per la settimana dopo: via le una tantum già fatte, dentro quelle che ne sono nate. */
  private prossime(m:Missione) {
    const attuali = m.temi ?? [m.tema];
    if (!m.esito) return attuali;
    const {fatte} = this.viaggio;
    const restano = attuali.filter(id => !(unaTantum.has(id) && fatte.includes(id)));
    const nuove = nate(attuali.filter(id => fatte.includes(id))).filter(id => !fatte.includes(id) && !restano.includes(id));
    return [...restano,...nuove].slice(0,6).sort((a,b) => a-b);
  }
  frasi: string[] = [];
  suggerimenti: string[] = [];
  trovate: {id:string; nome:string; descrizione:string; link:string; frasi:string[]; aree:number[]}[] = [];
  private richiestaSuggerimenti = 0;
  caricoElenco = false;
  async suggerisci(testo:string) {
    const richiesta = ++this.richiestaSuggerimenti;
    const parziale = testo.trim();
    this.caricoElenco = parziale.length >= 3 && !this.catalogo();
    const elenco = parziale.length < 3 ? [] : await this.dati.suggerisciKeywords(parziale).catch(() => []);
    if (richiesta !== this.richiestaSuggerimenti) return;
    this.caricoElenco = false;
    this.suggerimenti = elenco.filter(f => !this.frasi.includes(f)).slice(0,6);
    this.vista.markForCheck();
  }
  aggiungiFrase(frase:string, campo?:HTMLTextAreaElement) {
    const testo = frase.trim().slice(0,220);
    if (!testo || this.frasi.length >= 3 || this.frasi.includes(testo)) return;
    this.frasi = [...this.frasi,testo];
    this.suggerimenti = [];
    if (campo) campo.value = '';
  }
  togliFrase(frase:string) { this.frasi = this.frasi.filter(f => f !== frase); }
  async cerca(testoLibero: string) {
    const frasi = [...this.frasi, testoLibero.trim()].filter(Boolean);
    if (!frasi.length || this.attesa) return;
    this.attesa = true;
    try {
      const core = await this.sicurezza;
      if (this.fase !== 'altro') return;
      const unite = frasi.join(' ').toLowerCase();
      if (!core || cercaParoleSegnale(core,frasi).length || /ricatt|minacc|bullism|suicid|adesc|autoles|morire|foto intim|farmi male|farsi male|fa male|ferirsi/.test(unite)) {
        this.vai('aiuto');
        return;
      }
      const risultati = await this.dati.analizzaPreoccupazioni(frasi);
      if (this.fase !== 'altro') return;
      this.trovate = risultati.map(r => ({...r, aree:areeDaCategoria[r.id] ?? []})).filter(r => r.aree.length);
      if (!this.trovate.length) {
        this.avviso = 'Non ho trovato preoccupazioni simili. Prova con altre parole, scegli un’area o prova il questionario.';
        return;
      }
      this.ambiti = [...new Set(this.trovate.flatMap(r => r.aree))];
      this.filtro = -1;
      this.vai('trovate');
    } catch {
      this.avviso = 'L’elenco delle preoccupazioni non è disponibile adesso. Scegli direttamente un’area.';
    } finally {
      this.attesa = false;
      this.vista.markForCheck();
    }
  }

  private salva(viaggio: Viaggio) {
    // Solo RAM: chiudere o ricaricare la pagina termina la sessione.
    this.viaggio = viaggio;
  }
  accetta(formato:'pdf'|'word') {
    if (!this.selezione.length) return;
    const m = this.viaggio.attiva;
    const ruoli = [...this.gruppo];
    // Lo storico cresce di una settimana ogni volta che si chiude un bilancio.
    let passato = {storico:[] as SettimanaPassata[], totale:undefined as Totale|undefined};
    if (m && this.stessaCasa) {
      const storico = m.esito && m.segni ? [...(m.storico ?? []),this.settimanaChiusa(m)] : m.storico ?? [];
      passato = comprimiStorico(storico,m.totale,ruoli.length);
    }
    const serie = Math.floor(Math.random()*36**6).toString(36).toUpperCase().padStart(6,'0');
    // La stanchezza vale per la settimana in cui è stata segnalata.
    if (m?.esito) this.equipaggio = this.equipaggio.map(x => ({...x,stanco:false}));
    const responsabili = Object.fromEntries(Object.entries(this.bozza.responsabili ?? {})
      .filter(([id]) => this.selezione.includes(Number(id)) && unaTantum.has(Number(id))));
    const oggi = new Date().setHours(0,0,0,0);
    const prossima = new Date(m?.inizio ?? oggi);
    if (m?.esito) prossima.setDate(prossima.getDate()+7);
    const inizio = m ? (m.esito ? Math.max(oggi,prossima.setHours(0,0,0,0)) : m.inizio) : oggi;
    this.salva({...this.viaggio, attiva:{...this.bozza, ruoli, equipaggio:this.equipaggio, responsabili, serie, ...passato, inizio,
      taglia:0, esito:undefined, segni:undefined, apertura:undefined}});
    this.aBordo = true;
    this.vai('attiva');
    this.stampa(formato);
  }
  get foglio(): FoglioSemplice {
    const m = this.viaggio.attiva!;
    return {ruoli:m.ruoli, serie:m.serie, temi:m.temi ?? [m.tema], medie:m.medie, taglia:m.taglia, inizio:m.inizio,
      prima:senzaRegistro(m.ruoli?.length), storico:m.storico, totale:m.totale,
      tappe:this.viaggio.tappe-Number(!!m.esito), vela:this.viaggio.vela, regali:this.viaggio.regali ?? 0,
      // Se la settimana è già chiusa, la copia compilata riparte da prima: rileggerla non conta due volte.
      equipaggio:m.equipaggio?.map((x,p) => ({...x,punti:m.apertura?.punti[p] ?? x.punti})),
      livelli:this.viaggio.livelli, fatte:m.apertura?.fatte ?? this.viaggio.fatte, responsabili:m.responsabili};
  }
  async stampa(formato:'pdf'|'word'='pdf') {
    if (this.attesa) return;
    this.formato = formato;
    this.avviso = '';
    this.attesa = true;
    const foglio = this.foglio;
    const schede = this.schede;
    try {
      const segni = this.viaggio.attiva?.segni;
      const { stampaMissioni,salvaWord } = await import('../../rotta/stampe');
      if (formato === 'word') await salvaWord(foglio,schede,segni);
      else stampaMissioni(foglio,schede,segni);
    } catch {
      this.avviso = 'Non riesco a creare il documento. Riprova o compila la settimana a mano.';
    } finally {
      this.attesa = false;
      this.vista.markForCheck();
    }
  }
  azzeraFoto() {
    this.lette.clear();
    this.lettura = undefined;
    this.segni = senzaRegistro();
    this.avviso = '';
  }
  async leggiFoto(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file || this.attesa) return;
    this.avviso = '';
    this.attesa = true;
    try {
      if (file.size > 25000000) {
        this.avviso = 'Il file supera 25 MB. Usa le foto delle singole pagine.';
        return;
      }
      const { leggiWord, paginePdf } = await import('../../rotta/omr');
      if (/\.docx$/i.test(file.name)) {
        const {f,segni} = await leggiWord(file);
        if (this.fase !== 'scansione') return;
        this.azzeraFoto();
        this.segni = segni;
        this.verifica(f,true);
        return;
      }
      if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') {
        this.azzeraFoto();
        for await (const pagina of paginePdf(file)) {
          if (this.fase !== 'scansione') return;
          await this.leggiPagina(pagina);
        }
      } else await this.leggiPagina(file);
      if (this.fase === 'scansione' && this.lettura && this.lette.size === this.totali) this.verifica(this.lettura,true);
    } catch {
      if (this.fase !== 'scansione') return;
      if (/\.docx$/i.test(file.name)) this.avviso = 'Controlla che sia il Word di Rotta Digitale, con codice e tabelle originali. Usa solo X o celle vuote.';
      else if (/\.pdf$/i.test(file.name)) this.avviso = 'Non leggo il PDF. Usa il PDF di Rotta Digitale o una scansione nitida, con tutti e quattro gli angoli. Per Google Docs scegli il formato Word.';
      else this.avviso = 'Non leggo il foglio. Riprova in buona luce, con il QR in alto a destra e i quattro quadrati visibili, oppure usa il codice in basso.';
    } finally {
      this.attesa = false;
      this.vista.markForCheck();
    }
  }
  private async leggiPagina(pagina:Blob) {
    const { leggiFotoDiario, chiaveCerchio } = await import('../../rotta/omr');
    const lettura = await leggiFotoDiario(pagina, qr => {
      const f = leggiSemplice(qr ?? '');
      if (!f) throw new Error();
      return schemaCasa(f);
    },qrMissioni);
    if (this.fase !== 'scansione') return;
    const f = leggiSemplice(lettura.qr ?? '');
    if (!f) throw new Error();
    if (this.lettura && codiceSemplice({...this.lettura,pagina:0}) !== codiceSemplice({...f,pagina:0})) {
      throw new Error('Documento diverso');
    }
    if (!this.lettura) {
      this.lettura = f;
      this.segni = senzaRegistro(f.ruoli?.length);
    }
    const ids = f.ruoli ? geometriaCasa(f).ids : f.temi;
    // Le una tantum hanno solo il cerchio (persona 0, giorno 0): gli altri restano vuoti.
    ids.forEach((id,r) => etichetteCasa(f.ruoli).forEach((_,p) => {
      const indice = rigaCasa(id,p);
      this.segni[indice] = 0;
      for (let g = 0; g < 7; g++) {
        if (lettura.pieni.has(chiaveCerchio(String(f.ruoli ? id : r),p,g))) this.cambia(indice,g);
      }
    }));
    this.lette.add(f.pagina ?? 0);
    if (this.lette.size < this.totali) {
      const mancanti = Array.from({length:this.totali},(_,p) => p).filter(p => !this.lette.has(p));
      this.avviso = 'Pagine lette: '+this.lette.size+' su '+this.totali+'. Da fotografare: '+mancanti.map(p => p+1).join(', ')+'.';
    }
  }
  daCodice(codice:string) {
    const f = leggiSemplice(codice);
    if (f) this.verifica(f);
    else this.avviso = 'Controlla il codice in fondo alla pagina, compresi i trattini.';
  }
  verifica(f:FoglioSemplice, foto = false) {
    this.lettura = {...f};
    this.daFoto = foto;
    if (!foto) this.segni = senzaRegistro(f.ruoli?.length);
    const attiva = this.viaggio.attiva;
    const stessa = attiva && f.serie === attiva.serie && f.inizio === attiva.inizio;
    f.temi.forEach(id => etichetteCasa(f.ruoli).forEach((_,p) => {
      const k = rigaCasa(id,p);
      if (this.segni[k] < 0) this.segni[k] = stessa ? Math.max(0,attiva.segni?.[k] ?? 0) : 0;
    }));
    this.giorni = Array.from({length:7}, (_,i) => {
      const d = new Date(f.inizio);
      d.setDate(d.getDate()+i);
      return d.toLocaleDateString('it-IT',{weekday:'short',day:'numeric'});
    });
    this.vai('verifica');
  }
  settimanaChiusa(m:Missione): SettimanaPassata {
    const temi = m.temi ?? [m.tema];
    const n = m.ruoli?.length ?? 1;
    return {temi,conteggi:temi.flatMap(id => Array.from({length:n},(_,p) => {
      if (!unaTantum.has(id)) return this.conta(Math.max(0,m.segni?.[rigaCasa(id,p)] ?? 0));
      // Fatta una volta per tutti: si segna 1 al posto di chi se n'è occupato.
      return Number(p === (m.responsabili?.[id] ?? 0) && (m.segni?.[rigaCasa(id,0)] ?? 0) > 0);
    }))};
  }
  /** Giorni segnati da ogni persona per una missione della settimana in corso. */
  private giorniMissione(m:Missione, id:number) {
    const {temi,conteggi} = this.settimanaChiusa(m);
    const n = m.ruoli?.length ?? 1;
    const i = temi.indexOf(id);
    return conteggi.slice(i*n,(i+1)*n);
  }
  /** Spiegazione semplice: chi non ce l'ha fatta e perché la missione non è superata. */
  motivo(id:number) {
    const m = this.viaggio.attiva;
    if (!m?.segni) return '';
    return motivoMissione(id,this.giorniMissione(m,id),m.ruoli,etichetteCasa(m.ruoli),m.responsabili?.[id]);
  }
  /** Giorni della settimana precedente per una missione e una persona; -1 se la missione non c’era. */
  scorsa(m:Missione,id:number,p:number) {
    const s = m.storico?.at(-1);
    const i = s ? s.temi.indexOf(id) : -1;
    return s && i >= 0 ? s.conteggi[i*(m.ruoli?.length ?? 1)+p] : -1;
  }
  /** Settimane concluse, la più vecchia per prima, con i giorni segnati da ciascuno. */
  viaggioFamiglia(m:Missione) {
    const n = m.ruoli?.length ?? 1;
    const storico = m.storico ?? [];
    // Le una tantum non hanno giorni: non entrano nei conteggi.
    const giorniDi = (s:SettimanaPassata) => Array.from({length:n},(_,p) =>
      s.temi.reduce((t,id,i) => unaTantum.has(id) ? t : t+s.conteggi[i*n+p],0));
    const possibiliDi = (s:SettimanaPassata) => 7*s.temi.filter(id => !unaTantum.has(id)).length;
    const settimane = storico.map((s,k) => ({
      numero:this.viaggio.tappe-Number(!!m.esito)-storico.length+k+1,
      possibili:possibiliDi(s),
      titoli:s.temi.map(id => temi[id].missione),
      giorni:giorniDi(s)
    }));
    if (m.segni) {
      const chiusa = this.settimanaChiusa(m);
      settimane.push({numero:this.viaggio.tappe+Number(!m.esito),possibili:possibiliDi(chiusa),
        titoli:chiusa.temi.map(id => temi[id].missione),
        giorni:giorniDi(chiusa)});
    }
    const giorni = Array.from({length:n},(_,p) => (m.totale?.giorni[p] ?? 0)+settimane.reduce((t,s) => t+s.giorni[p],0));
    const possibili = (m.totale?.possibili ?? 0)+settimane.reduce((t,s) => t+s.possibili,0);
    return {settimane,riassunte:m.totale?.settimane ?? 0,giorni,possibili,nomi:etichetteCasa(m.ruoli)};
  }
  dataFoglio(f:FoglioSemplice) {
    return new Date(f.inizio).toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'});
  }
  pieno(i:number,g:number) { return !!(this.segni[i] & (1 << g)); }
  cambia(i:number,g:number) { this.segni[i] ^= 1 << g; }
  conta(n:number) { return n.toString(2).split('1').length - 1; }
  confermaFoglio() {
    const {tappe,vela,pagina,regali,livelli,fatte,equipaggio,vecchio,...m} = this.lettura!;
    this.regaloSettimana = -1;
    const segni = [...this.segni];
    const nomi = etichetteCasa(m.ruoli);
    let svolte = fatte ?? [];
    if (vecchio) {
      // Sui fogli vecchi anche le una tantum avevano sette cerchi: uno qualsiasi vale come «fatta».
      for (const id of m.temi.filter(x => unaTantum.has(x))) {
        const righe = nomi.map((_,p) => rigaCasa(id,p));
        const fatta = righe.some(k => segni[k] > 0);
        righe.forEach((k,p) => segni[k] = Number(fatta && !p));
      }
      for (const s of m.storico ?? []) svolte = aggiungiFatte(svolte,s,m.ruoli);
    }
    const persone = m.ruoli?.map((r,p) => ({...nuovoMarinaio(r,p),...equipaggio?.[p]}));
    this.equipaggio = persone ?? equipaggioIniziale();
    this.aBordo = true;
    this.scelto = 0;
    this.salva({tappe,vela,regali:regali ?? 0,livelli:livelli ?? nuovoViaggio().livelli,fatte:svolte,
      attiva:{...m,equipaggio:persone,tema:m.temi[0],segni}});
    this.vai('bilancio');
  }
  /** Avatar dopo la settimana appena chiusa: chi migliora e cosa ha vinto. */
  get migliorati() {
    const m = this.viaggio.attiva;
    const prima = m?.apertura?.punti;
    if (!m?.equipaggio || !prima) return [];
    const nomi = etichetteCasa(m.ruoli);
    return m.equipaggio.map((chi,p) => ({chi,nome:nomi[p],cresce:chi.punti > prima[p],
      premio:grado(chi.punti) === grado(prima[p]) ? '' : grado(chi.punti).accessorio}));
  }
  rispondi(esito: Esito) {
    const attiva = this.viaggio.attiva;
    if (!attiva || attiva.esito) return;
    const settimana = this.settimanaChiusa(attiva);
    const {fatte,tappe} = this.viaggio;
    const persone = attiva.equipaggio;
    const equipaggio = persone?.map((x,p) => haRispettato(p,settimana,persone.length,attiva.responsabili)
      ? {...x,punti:Math.min(puntiMassimi,x.punti+1)} : x);
    if (equipaggio && this.stessaCasa) this.equipaggio = equipaggio;
    this.salva({...this.viaggio, tappe:tappe+1, fatte:aggiungiFatte(fatte,settimana,attiva.ruoli),
      attiva:{...attiva, esito, equipaggio, apertura:{fatte,punti:persone?.map(x => x.punti) ?? []}}});
    this.vai('esito');
  }
  riprova() {
    this.preparaBozza();
    this.vai(this.selezione.length ? 'proposta' : 'scelta');
  }
  torna() {
    this.vai(this.viaggio.attiva?.esito ? 'esito' : this.viaggio.attiva ? 'attiva' : this.aBordo ? 'scelta' : 'equipaggio');
  }
  /** Un regalo per ogni settimana conclusa: si sceglie all'arrivo sull'isola e finisce nel QR. */
  get puoiScegliereRegalo() {
    const r = this.viaggio.regali ?? 0;
    return !!this.viaggio.attiva?.esito && contaRegali(r) < this.viaggio.tappe && contaRegali(r) < regaliBarca.length;
  }
  /** Regali delle isole legate alle aree delle missioni; se li avete già tutti, ogni regalo rimasto. */
  get regaliOfferti() {
    const areeMissioni = [...new Set([this.areaIsola, ...this.missioniRotta.map(areaDi)])];
    const vicini = areeMissioni.flatMap(a => isole[a].regali).filter(i => !this.haRegalo(i));
    return vicini.length ? vicini : regaliBarca.map((_,i) => i).filter(i => !this.haRegalo(i));
  }
  /** Isola che offre un regalo, per spiegare da dove arriva. */
  isolaDelRegalo(i:number) { return isole.find(x => x.regali.includes(i))?.nome ?? ''; }
  scegliRegalo(i:number) {
    if (!this.puoiScegliereRegalo) return;
    this.regaloSettimana = i;
    this.salva({...this.viaggio,regali:(this.viaggio.regali ?? 0) | (1 << i)});
  }
  haRegalo(i:number) { return !!((this.viaggio.regali ?? 0) & (1 << i)); }
  /** Quota della missione nella settimana in corso (conta il ragazzo più indietro); -1 se non è registrata. */
  quota(id:number) {
    const m = this.viaggio.attiva;
    if (!m?.segni || !(m.temi ?? [m.tema]).includes(id)) return -1;
    return quotaMissioneCasa(id,this.giorniMissione(m,id),m.ruoli);
  }
  /** Esito della missione nella settimana registrata: medaglia (mare calmo o mosso) o teschio (agitato). */
  segnoMissione(id:number): '' | 'medaglia' | 'teschio' {
    const m = this.viaggio.attiva;
    if (!m?.segni || !(m.temi ?? [m.tema]).includes(id)) return '';
    return statoMare(this.quota(id)) === 2 ? 'teschio' : 'medaglia';
  }
  get haScogliAgitati() { return this.missioniMare.some(s => statoMare(s.quota) === 2); }
  get missioniMare(): ScoglioSettimana[] {
    return this.schede.map(s => ({titolo:s.titolo, quota:Math.max(0,this.quota(s.i)), motivo:this.motivo(s.i)}));
  }
  /** Scogli dell'illustrazione: uno per missione (max 4), mare neutro finché la settimana non è registrata. */
  get scogliPaesaggio() {
    const posti = [[150,288],[208,286],[262,268],[104,284]];
    const missioni = this.viaggio.attiva ? (this.viaggio.attiva.temi ?? [this.viaggio.attiva.tema]) : this.selezione;
    const ids = missioni.length ? missioni.slice(0,4) : [-1,-1,-1];
    return ids.map((id,k) => {
      const q = id >= 0 ? this.quota(id) : -1;
      return {x:posti[k][0], y:posti[k][1], mare:q < 0 ? -1 : statoMare(q)};
    });
  }
  colora(vela: number) { this.salva({...this.viaggio,vela}); }
  cancella() {
    this.bozza = {tema:0,temi:[],medie:false,taglia:0,inizio:0};
    this.ambiti = [];
    this.frasi = [];
    this.trovate = [];
    this.filtro = -1;
    this.lettura = undefined;
    this.segni = senzaRegistro();
    this.equipaggio = equipaggioIniziale();
    this.aBordo = false;
    this.scelto = 0;
    this.azzeraFoto();
    this.regaloSettimana = -1;
    this.viaggio = nuovoViaggio();
    this.vai('equipaggio');
  }
}
