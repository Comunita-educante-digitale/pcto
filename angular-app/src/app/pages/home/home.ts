import { ChangeDetectorRef, Component, DestroyRef, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { RdAssistente } from '../../rotta/assistente';
import { RdAvatar } from '../../rotta/avatar';
import { RdBarca } from '../../rotta/barca';
import { RdGuida } from '../../rotta/guida';
import { RdMedaglia } from '../../rotta/medaglia';
import { RdPassi } from '../../rotta/passi';
import { AzioneAssistente, Indicazione, indicazione } from '../../rotta/consigliere';
import { Animale, mascotte } from '../../rotta/mascotte';
import { RdNavigazione, ScoglioSettimana } from '../../rotta/navigazione';
import { DataService, AppData } from '../../services/data.service';
import { AreaSegnale, Contatto, RottaCore, RottaCoreService, cercaParoleSegnale } from '../../rotta/core';

import { Aiutante, FoglioSemplice, regaliBarca, contaRegali, SettimanaPassata, Totale, comprimiStorico, leggiSemplice, senzaRegistro, maxCasa, ruoliCasa, ordineRuoli, spazioStorico, rigaCasa, etichetteCasa, pagineCasa, codiceSemplice } from '../../rotta/codici';
import { qrMissioni, schemaCasa, geometriaCasa } from '../../rotta/diario-layout';
import { Aspetto, FasciaScuola, Marinaio, classiScuola, eRagazzo, fasceFamiglia, senzaClasse, gradi, grado, nuovoMarinaio, lunghezzaNome, pulisciNome, opzioniAspetto, puntiMassimi, stili } from '../../rotta/equipaggio';
import { aree, areeDaCategoria, areaDi, daSapere, generate, isole, missioniArea, parteDa, perClasse, temi, unaTantum } from '../../rotta/missioni';
import { abitudini, abitudiniArea, consigliate, essenziali, vociEssenziali, domandeSentinella, promemoriaPediatra, titoloArea, valutaSentinelle, Risposte, aggiungiFatte, avanzamento, haRispettato, motivoMissione, nate, pezzoBarca, proposteArea, quotaMissioneCasa, statoMare } from '../../rotta/gioco';
const sorprese = [
  'Piegate una barchetta di carta e datele un nome insieme.',
  'Inventate un saluto segreto che solo la vostra famiglia conosce.',
  'Fate un picnic in salotto con un telo e una merenda.',
  'Cercate nel cielo una costellazione e inventatele un nome.',
  'Disegnate una mappa dei vostri posti preferiti e scegliete la prossima gita.'
];
type Fase = 'equipaggio' | 'sondaggio' | 'consigliate' | 'livello' | 'scelta' | 'abitudini' | 'missioni' | 'altro' | 'trovate' | 'aiuto' | 'proposta' | 'attiva' | 'bilancio' | 'esito' | 'scansione' | 'verifica';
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
  apertura?: {fatte:number[]; punti:number[]; gia?:number[]};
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
  /** Cose che la famiglia faceva già: non si propongono. */
  gia: number[];
  attiva?: Missione;
}
/** «10-16», «12» o vuoto: vero se almeno uno dei ragazzi ha già l'età per cui è pensata l'attività. */
const etaAdatta = (eta: string | number | undefined, massima: number) => {
  const minima = parseInt(String(eta ?? ''),10);
  return Number.isNaN(minima) || minima <= massima;
};
const nuovoViaggio = (): Viaggio => ({tappe:0,vela:0,regali:0,livelli:aree.map(() => 0),fatte:[],gia:[]});
const equipaggioIniziale = () => [4,3].map(nuovoMarinaio);
@Component({
  selector: 'app-home',
  imports: [NgTemplateOutlet, RouterLink, RdAssistente, RdAvatar, RdBarca, RdGuida, RdMedaglia, RdNavigazione, RdPassi],
  host: {'(window:popstate)':'indietro($event)','(window:beforeunload)':'primaDiUscire($event)'},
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
    return [...new Set(gruppi.flatMap(a => proposteArea(a,this.viaggio.livelli[a],this.viaggio.fatte,this.viaggio.gia)))];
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
    if (this.viaggio.gia.includes(madre)) return `Parte da ${nome}, che fate già`;
    return this.viaggio.fatte.includes(madre) ? `Parte da ${nome}, che avete già superato` : `Prima, se volete, provate ${nome}`;
  }
  alternaArea(i:number) {
    this.ambiti = this.ambiti.includes(i) ? this.ambiti.filter(x => x !== i) : [...this.ambiti,i];
    this.filtro = -1;
  }
  apriMissioni() {
    this.filtro = -1;
    const temi = this.selezione.filter(i => this.ammessa(i));
    this.bozza = {...this.bozza,temi,tema:temi[0] ?? 0};
    const nuove = this.ambiti.filter(a => !this.conosciuta(a));
    if (nuove.length) this.chiedi(nuove);
    else this.vai('missioni');
  }
  readonly abitudini = abitudini;
  readonly essenziali = essenziali;
  /** Il questionario iniziale è già stato visto in questa visita. */
  private sondaggioVisto = false;
  get quanteEssenziali() { return vociEssenziali.filter(v => this.viaggio.gia.includes(v.id)).length; }
  readonly totaleEssenziali = vociEssenziali.length;
  /** Una o due missioni da cui cominciare: si leggono sopra le aree, la spiegazione si apre con «Vedi perché». */
  get consigli() {
    return consigliate(this.viaggio.gia,this.viaggio.fatte).map(v => ({...v,m:this.scheda(v.id)}));
  }
  /** L'area contiene una delle missioni consigliate. */
  areaConsigliata(a:number) {
    return consigliate(this.viaggio.gia,this.viaggio.fatte).some(v => areaDi(v.id) === a);
  }
  essenziale(id:number) { return vociEssenziali.some(v => v.id === id); }
  fineSondaggio() {
    this.sondaggioVisto = true;
    this.vai('scelta');
  }
  accettaConsigli() {
    const ids = this.consigli.map(v => v.id);
    const temi = [...new Set([...this.selezione,...ids])].sort((a,b) => a-b).slice(0,6);
    this.ambiti = [...new Set([...this.ambiti,...temi.map(areaDi)])];
    this.bozza = {...this.bozza,temi,tema:temi[0] ?? 0};
    this.daSalvare = true;
    this.apriMissioni();
  }
  /** Aree di cui stiamo chiedendo «cosa fate già?». */
  daChiedere: number[] = [];
  /** Dopo un passaggio di livello si chiedono solo le missioni nuove, senza le domande per gli adulti. */
  private soloNuove = false;
  /** Le abitudini vengono prima delle domande per gli adulti: dopo un passaggio di livello o su richiesta. */
  abitudiniPrima = false;
  private chieste = new Set<number>();
  /** Risposte alle domande sentinella: solo in questa pagina, mai sul foglio né nel QR. */
  risposte: Risposte = {};
  private foglioCore?: RottaCore;
  consiglio: AreaSegnale[] = [];
  /** Un'area già affrontata non si richiede ogni settimana: lo dicono le missioni scritte sul foglio. */
  private conosciuta(a:number) {
    const {fatte,attiva} = this.viaggio;
    // Le voci del questionario iniziale non contano: lì le domande per gli adulti non ci sono.
    const gia = this.viaggio.gia.filter(id => !this.essenziale(id));
    const viste = [...gia,...fatte,...(attiva?.temi ?? []),...(attiva?.storico ?? []).flatMap(s => s.temi)];
    return this.chieste.has(a) || viste.some(id => areaDi(id) === a);
  }
  chiedi(quali:number[], soloNuove = false, abitudiniPrima = soloNuove) {
    this.daChiedere = [...quali];
    this.soloNuove = soloNuove;
    this.abitudiniPrima = abitudiniPrima;
    this.vai('abitudini');
  }
  /** Abitudini da chiedere, area per area; quelle in comune compaiono una volta sola. */
  get gruppiAbitudini() {
    const viste = new Set<number>();
    return this.daChiedere.map(area => {
      // Quello che abbiamo appena chiesto nel questionario iniziale non si chiede due volte.
      const voci = abitudiniArea(area,this.viaggio.livelli[area],this.viaggio.fatte,this.soloNuove)
        .filter(id => !viste.has(id) && (this.abitudiniPrima || !this.essenziale(id)));
      voci.forEach(id => viste.add(id));
      return {area,voci,segnate:voci.filter(id => this.viaggio.gia.includes(id)).length};
    }).filter(g => g.voci.length);
  }
  segnaGia(id:number) {
    const {gia} = this.viaggio;
    const toglie = gia.includes(id);
    this.salva({...this.viaggio,gia:toglie ? gia.filter(x => x !== id) : [...gia,id].sort((a,b) => a-b)});
    if (toglie || !this.selezione.includes(id)) return;
    const temi = this.selezione.filter(x => x !== id);
    this.bozza = {...this.bozza,temi,tema:temi[0] ?? 0};
  }
  get domandeAdulti() {
    return this.foglioCore && !this.soloNuove ? domandeSentinella(this.foglioCore,this.daChiedere,this.risposte) : [];
  }
  rispostaAdulti(id:string, valore:number) {
    const {[id]:attuale, ...altre} = this.risposte;
    this.risposte = attuale === valore ? altre : {...altre,[id]:valore};
  }
  get segnaliAdulti() {
    const domande = this.domandeAdulti;
    return this.foglioCore ? valutaSentinelle(this.foglioCore,domande,this.risposte) : {consiglio:[],osservare:[]};
  }
  fineAbitudini() {
    this.daChiedere.forEach(a => this.chieste.add(a));
    this.consiglio = this.segnaliAdulti.consiglio;
    if (this.consiglio.length) this.vai('aiuto');
    else this.dalleAbitudini();
  }
  /** Alle missioni: dopo un passaggio di livello si parte da quelle dell'area. */
  dalleAbitudini() {
    this.vai('missioni');
    this.filtro = this.soloNuove ? this.areaLivello : -1;
  }
  /** A chi porta il consiglio: ricatti e adescamento prima di tutto, poi il pediatra, poi la scuola. */
  private versoChi(aree:AreaSegnale[]): 'aiuto' | 'pediatra' | 'scuola' {
    if (aree.some(a => a.livello === 'chiamata')) return 'aiuto';
    return aree.some(a => a.destinatari.includes('pediatra')) ? 'pediatra' : 'scuola';
  }
  /** Un consiglio, mai un allarme. */
  get testiConsiglio() {
    return {
      aiuto: {
        titolo:'Vi consigliamo di chiedere aiuto',
        intro:'Quello che avete raccontato non si risolve da soli. Non è colpa vostra né di vostro figlio: c’è chi se ne occupa ogni giorno.',
        missioni:'Le missioni possono aspettare: prima chiedete aiuto.'
      },
      pediatra: {
        titolo:'Vi consigliamo di parlarne con il pediatra',
        intro:'Da quello che avete raccontato, vale la pena chiedere un parere. Non è una diagnosi e non è un giudizio su di voi: è il primo passo, il più semplice.',
        missioni:'Le missioni vi accompagnano anche mentre aspettate la visita.'
      },
      scuola: {
        titolo:'Vi consigliamo di parlarne con la scuola',
        intro:'Prima però parlatene in casa, con calma. Capita a molti ragazzi, e si può rimediare: non è un’etichetta.',
        missioni:'Le missioni sui social e sulle relazioni possono aiutarvi.'
      }
    }[this.versoChi(this.consiglio)];
  }
  /** Riga sotto le domande: prepara a quello che verrà dopo. */
  get avvisoAdulti() {
    const {consiglio,osservare} = this.segnaliAdulti;
    if (consiglio.length) return {
      aiuto:'Grazie. Prima delle missioni vi diciamo a chi chiedere aiuto.',
      pediatra:'Grazie. Prima delle missioni vi daremo un consiglio, con un promemoria da portare al pediatra.',
      scuola:'Grazie. Prima delle missioni vi daremo un consiglio su come parlarne in casa e con la scuola.'
    }[this.versoChi(consiglio)];
    return osservare.some(a => !a.messaggio_osservare)
      ? 'Grazie. Per ora tenetelo d’occhio e partite dalle missioni. Se dura da qualche settimana, o pesa su scuola, sonno o amicizie, parlatene con il pediatra.' : '';
  }
  get urgente() { return this.consiglio.some(a => a.livello === 'chiamata'); }
  get promemoria() {
    if (!this.foglioCore) return [];
    return promemoriaPediatra(this.foglioCore,this.domandeAdulti,this.risposte,this.consiglio.filter(a => a.destinatari.includes('pediatra')));
  }
  titoloArea(a:AreaSegnale) { return this.foglioCore ? titoloArea(this.foglioCore,a) : a.area; }
  /** Indicazioni della guida da seguire a casa; il bilancio di salute vale solo se consigliamo il pediatra. */
  get consigliCasa() {
    const consigli = this.foglioCore?.approfondimenti_adulti?.consigli ?? [];
    return this.promemoria.length ? consigli : consigli.slice(1);
  }
  get domandePediatra() { return this.foglioCore?.approfondimenti_adulti?.domande_pediatra ?? []; }
  readonly oggi = new Date().toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'});
  /** Stampa solo il promemoria: una copia temporanea del riquadro, tolta appena finita la stampa. */
  stampaPromemoria(riquadro:HTMLElement) {
    document.getElementById('foglio-promemoria')?.remove();
    const copia = riquadro.cloneNode(true) as HTMLElement;
    copia.id = 'foglio-promemoria';
    document.body.append(copia);
    document.body.classList.add('stampa-promemoria');
    addEventListener('afterprint',() => {
      copia.remove();
      document.body.classList.remove('stampa-promemoria');
    },{once:true});
    print();
  }
  /** Con chi parlarne: per ricatti e adescamento prima i numeri nazionali, altrimenti le figure vicine. */
  get contattiConsiglio(): Contatto[] {
    if (!this.foglioCore) return [];
    const ids = new Set(this.consiglio.flatMap(a => a.destinatari));
    const locali = this.foglioCore.contatti_locali_tipi.filter(c => ids.has(c.id)).map(c => {
      const recapito = this.catalogo()?.contattiLocali?.find(l => l.tipo === c.id && l.telefono);
      return recapito ? {...c,nome:recapito.nome || c.nome,telefono:recapito.telefono} : c;
    });
    const nazionali = this.foglioCore.contatti_nazionali.filter(c => ids.has(c.id));
    return this.urgente ? [...nazionali,...locali] : [...locali,...nazionali];
  }
  /** Aree scelte in cui la famiglia fa già tutto: si può salire senza nuove missioni. */
  get giaPronte() { return this.ambiti.filter(a => this.leFateTutte(a)); }
  /** Nell’area non resta niente da provare: si sale con quello che la famiglia faceva già. */
  leFateTutte(a:number) { const x = this.avanti(a); return x.pronta && x.vostre === x.totale; }
  /** Si può scegliere: è proposta, oppure la famiglia la fa già ma vuole provarla comunque. */
  private ammessa(id:number) { return this.proposte.includes(id) || this.giaNostre.includes(id); }
  /** Abitudini segnate nelle aree aperte: si vedono a parte e si possono provare comunque. */
  get giaNostre() {
    const gruppi = this.filtro < 0 ? this.ambiti : [this.filtro];
    return this.viaggio.gia.filter(id => gruppi.some(a => missioniArea(a).includes(id)));
  }
  readonly colori = ['#e95a36','#187d77','#60469d'];
  readonly vele = ['Corallo','Smeraldo','Viola'];
  viaggio = nuovoViaggio();
  readonly regaliBarca = regaliBarca;
  regaloSettimana = -1;
  fase: Fase = 'equipaggio';
  private readonly vista = inject(ChangeDetectorRef);
  /** Vero se ci sono scelte o correzioni che non sono ancora in un documento scaricato. */
  daSalvare = false;
  readonly classiScuola = classiScuola;
  readonly eRagazzo = eRagazzo;
  /** Vero dopo «Salpiamo» se manca la classe di un ragazzo. */
  classeMancante = false;
  errore = false;
  codiceAperto = false;
  /** Primo tocco su «Conferma» con tutti i cerchi vuoti: chiediamo se è voluto. */
  foglioVuoto = false;
  readonly ruoliCasa = ruoliCasa;
  readonly ordineRuoli = ordineRuoli;
  readonly lunghezzaNome = lunghezzaNome;
  /** Mentre si scrive un nome il campo non si tocca: si sistema quando si esce. */
  scrivendo = false;
  readonly pulisciNome = pulisciNome;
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
  private provenienza?: Fase;
  /** Ultima persona tolta: si può rimettere a bordo con un tocco. */
  sceso?: {posto:number; chi:Marinaio; nome:string; responsabili?:Record<number,number>};
  /** Aggiorna una persona; se l'equipaggio è quello della settimana in corso, anche lì. */
  aggiorna(p:number, modifica:Partial<Marinaio>) {
    const stessa = this.stessaCasa && !('ruolo' in modifica);
    if (modifica.ruolo !== undefined && !eRagazzo(modifica.ruolo)) modifica = {...modifica,classe:0};
    this.equipaggio = this.equipaggio.map((m,i) => i === p ? {...m,...modifica} : m);
    if (!this.ragazziSenzaClasse.length) this.classeMancante = false;
    this.daSalvare = true;
    const attiva = this.viaggio.attiva;
    if (stessa && attiva) this.salva({...this.viaggio,attiva:{...attiva,equipaggio:this.equipaggio,medie:this.soloMedie(attiva.medie)}});
  }
  prossimo(p:number, chiave:keyof Aspetto) {
    this.aggiorna(p,{[chiave]:(this.equipaggio[p][chiave]+1) % opzioniAspetto[chiave]});
  }
  aCaso(p:number) {
    const caso = (n:number) => Math.floor(Math.random()*n);
    this.aggiorna(p,{pelle:caso(opzioniAspetto.pelle),stile:caso(opzioniAspetto.stile),
      colore:caso(opzioniAspetto.colore),maglia:caso(opzioniAspetto.maglia)});
  }
  imbarca(ruolo:number) {
    this.equipaggio = [...this.equipaggio,nuovoMarinaio(ruolo,this.equipaggio.length)];
    this.scelto = this.equipaggio.length-1;
    this.sceso = undefined;
    this.daSalvare = true;
  }
  sbarca(p:number) {
    this.sceso = {posto:p,chi:this.equipaggio[p],nome:etichetteCasa(this.gruppo,this.equipaggio)[p],responsabili:this.bozza.responsabili};
    this.daSalvare = true;
    this.equipaggio = this.equipaggio.filter((_,i) => i !== p);
    this.scelto = Math.min(this.scelto,this.equipaggio.length-1);
    // Gli incarichi seguono le persone: chi viene dopo scala di un posto.
    const incarichi = Object.entries(this.bozza.responsabili ?? {}).filter(([,chi]) => chi !== p);
    this.bozza = {...this.bozza,responsabili:Object.fromEntries(incarichi.map(([id,chi]) => [id,chi > p ? chi-1 : chi]))};
  }
  risali() {
    if (!this.sceso) return;
    const {posto,chi,responsabili} = this.sceso;
    this.equipaggio = [...this.equipaggio.slice(0,posto),chi,...this.equipaggio.slice(posto)];
    this.bozza = {...this.bozza,responsabili};
    this.scelto = posto;
    this.sceso = undefined;
  }
  get classiMancanti() { return this.ragazziSenzaClasse.map(p => etichetteCasa(this.gruppo,this.equipaggio)[p]).join(', '); }
  get ragazziSenzaClasse() { return senzaClasse(this.equipaggio); }
  /** Persone e fasce di scuola di una missione: quelle del foglio in corso o dell'equipaggio che si sta preparando. */
  private fasce(m:Missione): FasciaScuola[] {
    const persone = m === this.viaggio.attiva ? m.equipaggio : this.equipaggio;
    return persone ? fasceFamiglia(persone,m.medie) : [m.medie ? 'medie' : 'primaria'];
  }
  private soloMedie(medie:boolean) { return fasceFamiglia(this.equipaggio,medie).join() === 'medie'; }
  /** «Figlio (1ª media)»: serve solo sullo schermo, sul foglio la classe non è scritta. */
  get aBordoConClasse() {
    return etichetteCasa(this.gruppo,this.equipaggio).map((nome,p) => {
      const classe = classiScuola[this.equipaggio[p].classe ?? 0].nome;
      return classe ? `${nome} (${classe})` : nome;
    }).join(', ');
  }
  /** Regole di partenza per l'età dei ragazzi, dalle dotazioni del foglio core. */
  get regoleEta() {
    const dotazioni = this.foglioCore?.dotazioni ?? [];
    return this.fasce(this.bozza).map(fascia => ({
      titolo:fascia === 'medie' ? 'Per chi fa le medie' : 'Per chi fa la primaria',
      voci:dotazioni.map(d => ({nome:d.nome,testo:d[fascia]}))
    }));
  }
  salpa() {
    const [manca] = this.ragazziSenzaClasse;
    if (manca !== undefined) {
      this.scelto = manca;
      this.classeMancante = true;
      requestAnimationFrame(() => document.getElementById('classe')?.focus());
      return;
    }
    const attiva = this.viaggio.attiva;
    const prima = this.provenienza;
    // Chi è passato solo a ritoccare un avatar torna dov'era; altrimenti serve un foglio nuovo.
    if (this.aBordo && prima && (!attiva || this.stessaCasa) && this.raggiungibile(prima)) {
      this.vai(prima);
      return;
    }
    this.aBordo = true;
    if (attiva && !this.selezione.length) this.riprova();
    else this.vai(this.selezione.length ? 'proposta' : this.sondaggioVisto ? 'scelta' : 'sondaggio');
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
    // La prima voce della cronologia, e ogni ritorno dalle altre pagine, ricorda la schermata.
    const vista = inject(Router).events.subscribe(e => {
      if (e instanceof NavigationEnd && this.inVista) this.annota();
    });
    inject(DestroyRef).onDestroy(() => vista.unsubscribe());
    this.sicurezza.then(core => {
      this.foglioCore = core ?? undefined;
      this.vista.markForCheck();
    });
    this.dati.getAppData().then(({data}) => this.catalogo.set(data)).catch(() => this.catalogo.set(null));
  }

  get corrente() {
    return ['attiva','bilancio','esito'].includes(this.fase) && this.viaggio.attiva ? this.viaggio.attiva : this.bozza;
  }
  get selezione() { return this.bozza.temi ?? [this.bozza.tema]; }
  scheda(i:number, m: Missione = this.bozza) {
    const t = temi[i];
    const catalogo = this.catalogo();
    const collegate = Object.values(catalogo?.activities ?? {}).filter(a => a.regola === t.regola);
    // Le schede indicano l'età di ogni attività: con la classe nota si tengono quelle adatte.
    const fasce = this.fasce(m);
    const eta = Math.max(0,...this.equipaggio.map(x => classiScuola[x.classe ?? 0].eta));
    const idee = eta ? collegate.filter(a => etaAdatta(a.eta,eta)) : collegate;
    const domande = (catalogo?.testQuestions ?? []).filter(q => q.se_si === t.regola || q.se_no === t.regola);
    const fonte = catalogo?.rules[t.regola];
    // Le versioni più corte servono solo ai fogli della prima versione (`taglia` 1 e 2).
    let gesto = t.piena;
    if (m.taglia === 2) gesto = t.minima ?? gesto;
    else if (m.taglia === 1) gesto = t.breve ?? 'Una volta questa settimana: ' + gesto.charAt(0).toLowerCase() + gesto.slice(1);
    const idea = this.perFascia(fasce,t.piccoli ?? 'Facciamo vedere come si fa e poi proviamo insieme.',
      t.grandi ?? 'Lasciamo decidere ai ragazzi come organizzarsi. Cosa serve da noi adulti?');
    const adattato = perClasse[i];
    if (adattato && fasce.length && !m.taglia) gesto = this.perFascia(fasce,...adattato);
    return {i,titolo:t.missione,gesto,cerchio:t.cerchio,facile:t.breve ?? t.minima,idea,sapere:daSapere[i],fonte,idee,domande,una:unaTantum.has(i)};
  }
  /** Un solo testo se i ragazzi sono tutti nella stessa scuola, altrimenti tutti e due. */
  private perFascia(fasce:FasciaScuola[], primaria:string, medie:string) {
    if (fasce.length === 2) return `Primaria: ${primaria} Medie: ${medie}`;
    return fasce[0] === 'medie' ? medie : primaria;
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
  avanti(a:number) { return avanzamento(a,this.viaggio.livelli[a],this.viaggio.fatte,this.viaggio.gia); }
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
    const a = this.areaLivello;
    this.ambiti = [...new Set([a,...this.selezione.map(areaDi)])];
    this.filtro = a;
    if (abitudiniArea(a,this.viaggio.livelli[a],this.viaggio.fatte,true).length) this.chiedi([a],true);
    else this.vai('missioni');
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
  /** L'indirizzo è quello della home (le altre pagine hanno un percorso dopo «#/»). */
  private get inVista() { return /^#?\/?($|[#?])/.test(location.hash); }
  private annota() { history.replaceState({...history.state,rottaFase:this.fase},''); }
  /** Tasto Indietro o Avanti del browser: cambia schermata senza uscire e senza perdere niente. */
  indietro(e: PopStateEvent) {
    if (!this.inVista) return;
    const finestra = document.querySelector<HTMLDialogElement>('dialog[open]');
    if (finestra) {
      finestra.close();
      history.pushState({...history.state,rottaFase:this.fase},'');
      return;
    }
    const chiesta = (e.state?.rottaFase ?? this.casa) as Fase;
    if (chiesta === this.fase) return;
    this.vai(this.raggiungibile(chiesta) ? chiesta : this.casa,true);
    this.annota();
  }
  /** Una schermata della cronologia può non avere più senso, per esempio dopo un nuovo foglio. */
  private raggiungibile(fase: Fase) {
    const m = this.viaggio.attiva;
    switch (fase) {
      case 'missioni': return this.ambiti.length > 0;
      case 'abitudini': return this.daChiedere.length > 0;
      case 'consigliate': return this.sondaggioVisto || !!m;
      case 'proposta': return this.selezione.length > 0;
      case 'trovate': return this.trovate.length > 0;
      case 'verifica': return !!this.lettura;
      case 'livello': return this.viaggio.livelli[this.areaLivello] > 0;
      case 'attiva': return !!m && !m.esito;
      case 'bilancio': return !!m?.segni;
      case 'esito': return !!m?.esito;
      default: return true;
    }
  }
  /** Il sito non usa cookie: prima di chiudere avvisiamo se c'è qualcosa non ancora scaricato. */
  primaDiUscire(e: BeforeUnloadEvent) {
    // Mai mettere un ostacolo davanti a una telefonata di aiuto.
    if (!this.daSalvare || document.activeElement?.matches('a[href^="tel:"]')) return;
    e.preventDefault();
  }
  /** Assistente: acceso quando si apre il sito. La scelta della famiglia sta nel QR, come tutto il resto. */
  assistente = true;
  animale?: Animale;
  private letti = 0;
  private detto?: {chiave:string; dice:Indicazione | null};
  private get aiutante(): Aiutante | undefined {
    const animale = mascotte.findIndex(m => m.id === this.animale)+1;
    return animale || !this.assistente ? {animale,acceso:this.assistente} : undefined;
  }
  private riprendiAssistente(a?: Aiutante) {
    if (!a) return;
    this.assistente = a.acceso;
    this.animale = mascotte[a.animale-1]?.id;
  }
  /** Prossima cosa da fare; lo stesso oggetto finché l'indicazione non cambia. */
  get dice(): Indicazione | null {
    const [manca] = this.ragazziSenzaClasse;
    const m = this.viaggio.attiva;
    const dice = indicazione({
      fase:this.fase, letti:this.letti, aBordo:this.aBordo, settimanaInCorso:!!m,
      senzaClasse:manca === undefined ? '' : etichetteCasa(this.gruppo,this.equipaggio)[manca], classeInVista:manca === this.scelto,
      aree:this.ambiti.length, domandeAdulti:this.domandeAdulti.length > 0, consiglio:this.segnaliAdulti.consiglio.length > 0,
      missioni:this.selezione.length, senzaIncarico:this.senzaIncarico, attesa:this.attesa, errore:this.errore,
      settimanaFinita:!!m && this.fase === 'attiva' && this.pronta, scadenza:this.fase === 'attiva' ? this.scadenza : '',
      pagineLette:this.lette.size > 0, foglioVuoto:this.foglioVuoto, regalo:this.puoiScegliereRegalo, livello:this.areePronte.length > 0,
      abitudiniPrima:this.abitudiniPrima, consigli:consigliate(this.viaggio.gia,this.viaggio.fatte).length, daRipassare:this.fase === 'bilancio' && this.haScogliAgitati
    });
    const chiave = JSON.stringify([this.fase,dice]);
    if (this.detto?.chiave !== chiave) this.detto = {chiave,dice};
    return this.detto.dice;
  }
  assisti(azione:AzioneAssistente) {
    switch (azione) {
      case 'avanti': this.letti++; break;
      case 'scansiona': this.vai('scansione'); break;
      case 'salpa': this.salpa(); break;
      case 'missioni': this.apriMissioni(); break;
      case 'abitudini': this.fineAbitudini(); break;
      case 'foglio': this.vai('proposta'); break;
      case 'conferma': this.confermaFoglio(); break;
      case 'nuove': this.nuoveMissioni(); break;
      case 'consiglio': this.fineSondaggio(); break;
      case 'accetta': this.accettaConsigli(); break;
      case 'aree': this.vai('scelta'); break;
    }
  }
  /** Passi per preparare il foglio; -1 quando la settimana è già in corso. */
  get passo() {
    switch (this.fase) {
      case 'equipaggio': return this.viaggio.attiva ? -1 : 0;
      case 'sondaggio': return 1;
      case 'consigliate': case 'scelta': case 'altro': case 'trovate': case 'abitudini': case 'missioni': return 2;
      case 'proposta': return 3;
      default: return -1;
    }
  }
  vaiPasso(n: number) {
    if (n === 2) this.rivedi();
    else this.vai(n ? 'sondaggio' : 'equipaggio');
  }
  /** Una tantum ancora senza nessuno che abbia detto «Lo faccio io». */
  get senzaIncarico() {
    return this.selezione.filter(id => unaTantum.has(id) && this.bozza.responsabili?.[id] === undefined).length;
  }
  vai(fase: Fase, daCronologia = false) {
    if (fase === 'bilancio') this.riapri();
    if (fase === 'scansione' && this.fase !== 'scansione') this.azzeraFoto();
    if (fase === 'equipaggio' && this.fase !== 'equipaggio') this.provenienza = this.fase;
    if (!daCronologia && fase !== this.fase && this.inVista) {
      history.pushState({...history.state,rottaFase:fase},'');
    }
    this.errore = false;
    this.codiceAperto = false;
    this.foglioVuoto = false;
    this.sceso = undefined;
    if (fase !== this.fase) this.letti = 0;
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
    this.daSalvare = true;
  }
  rivedi() {
    this.filtro = -1;
    if (!this.ambiti.length || !this.selezione.every(i => this.ammessa(i))) {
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
        this.consiglio = [];
        this.vai('aiuto');
        return;
      }
      const risultati = await this.dati.analizzaPreoccupazioni(frasi);
      if (this.fase !== 'altro') return;
      this.trovate = risultati.map(r => ({...r, aree:areeDaCategoria[r.id] ?? []})).filter(r => r.aree.length);
      if (!this.trovate.length) {
        this.avviso = 'Non ho trovato preoccupazioni simili. Provate con altre parole, scegliete un’area o provate il questionario.';
        return;
      }
      this.ambiti = [...new Set(this.trovate.flatMap(r => r.aree))];
      this.filtro = -1;
      this.vai('trovate');
    } catch {
      this.avviso = 'L’elenco delle preoccupazioni non è disponibile adesso. Scegliete direttamente un’area.';
    } finally {
      this.attesa = false;
      this.vista.markForCheck();
    }
  }

  private salva(viaggio: Viaggio) {
    // Solo RAM: chiudere o ricaricare la pagina termina la sessione.
    this.daSalvare = true;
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
      passato = comprimiStorico(storico,m.totale,ruoli.length,spazioStorico(this.equipaggio));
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
    this.salva({...this.viaggio, attiva:{...this.bozza, medie:this.soloMedie(this.bozza.medie), ruoli, equipaggio:this.equipaggio, responsabili, serie, ...passato, inizio,
      taglia:0, esito:undefined, segni:undefined, apertura:undefined}});
    this.aBordo = true;
    this.vai('attiva');
    this.stampa(formato);
  }
  get foglio(): FoglioSemplice {
    const m = this.viaggio.attiva!;
    return {ruoli:m.ruoli, serie:m.serie, temi:m.temi ?? [m.tema], medie:m.medie, taglia:m.taglia, inizio:m.inizio,
      prima:senzaRegistro(m.ruoli?.length), storico:m.storico, totale:m.totale,
      tappe:this.viaggio.tappe-Number(!!m.esito), vela:this.viaggio.vela, regali:this.viaggio.regali ?? 0, aiutante:this.aiutante,
      // Se la settimana è già chiusa, la copia compilata riparte da prima: rileggerla non conta due volte.
      equipaggio:m.equipaggio?.map((x,p) => ({...x,punti:m.apertura?.punti[p] ?? x.punti})),
      livelli:this.viaggio.livelli, fatte:m.apertura?.fatte ?? this.viaggio.fatte, gia:m.apertura?.gia ?? this.viaggio.gia, responsabili:m.responsabili};
  }
  async stampa(formato:'pdf'|'word'='pdf') {
    if (this.attesa) return;
    this.formato = formato;
    this.avviso = '';
    this.attesa = true;
    this.errore = false;
    const foglio = this.foglio;
    const schede = this.schede;
    try {
      const segni = this.viaggio.attiva?.segni;
      const { stampaMissioni,salvaWord } = await import('../../rotta/stampe');
      if (formato === 'word') await salvaWord(foglio,schede,segni);
      else stampaMissioni(foglio,schede,segni);
      this.daSalvare = false;
      const nome = `Rotta-Digitale-settimana-${foglio.tappe+1}${segni ? '-compilata' : ''}.${formato === 'word' ? 'docx' : 'pdf'}`;
      this.avviso = `Scaricato: ${nome}. Di solito si trova nella cartella Download.`;
    } catch {
      this.errore = true;
      this.avviso = 'Non riesco a creare il documento. Riprovate o compilate la settimana a mano.';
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
    this.errore = false;
  }
  async leggiFoto(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file || this.attesa) return;
    this.avviso = '';
    this.errore = false;
    this.attesa = true;
    try {
      if (file.size > 25000000) {
        this.errore = true;
        this.avviso = 'Il file supera 25 MB. Usate le foto delle singole pagine.';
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
    } catch (causa) {
      if (this.fase !== 'scansione') return;
      this.errore = true;
      const { ErroreLettura } = await import('../../rotta/omr');
      if (/\.docx$/i.test(file.name)) this.avviso = 'Non leggo il Word. Controllate che sia il Word di Rotta Digitale, con codice e tabelle originali. Usate solo X o celle vuote.';
      else if (causa instanceof ErroreLettura) this.avviso = causa.message;
      else if (/\.pdf$/i.test(file.name)) this.avviso = 'Non leggo il PDF. Usate il PDF di Rotta Digitale o una scansione nitida, con tutti e quattro gli angoli. Per Google Docs scegliete il formato Word.';
      else this.avviso = 'Non riesco ad aprire questa immagine. Scattate una foto nuova dall’app, oppure usate un file JPG o PNG.';
    } finally {
      this.attesa = false;
      this.vista.markForCheck();
    }
  }
  private async leggiPagina(pagina:Blob) {
    const { leggiFotoDiario, chiaveCerchio, ErroreLettura } = await import('../../rotta/omr');
    const lettura = await leggiFotoDiario(pagina, qr => {
      const f = leggiSemplice(qr ?? '');
      if (!f) throw new ErroreLettura(qr
        ? 'Il QR è leggibile, ma non è di un foglio di Rotta Digitale. Controllate di avere la pagina giusta.'
        : 'Vedo il foglio, ma non riesco a leggere il QR in alto a destra. Avvicinatevi un po’, evitate ombre e riflessi e usate la foto originale.');
      return schemaCasa(f);
    },qrMissioni);
    if (this.fase !== 'scansione') return;
    const f = leggiSemplice(lettura.qr ?? '');
    if (!f) throw new Error();
    if (this.lettura && codiceSemplice({...this.lettura,pagina:0}) !== codiceSemplice({...f,pagina:0})) {
      throw new ErroreLettura('Questa pagina è di un altro foglio. Usate le pagine della stessa settimana, oppure toccate «Ricomincia».');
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
    else {
      this.errore = true;
      this.avviso = 'Il codice non è completo o contiene un errore. Copiatelo dal fondo della pagina, compresi i trattini: comincia con RS.';
    }
  }
  verifica(f:FoglioSemplice, foto = false) {
    this.lettura = {...f};
    this.riprendiAssistente(f.aiutante);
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
    return motivoMissione(id,this.giorniMissione(m,id),m.ruoli,etichetteCasa(m.ruoli,m.equipaggio),m.responsabili?.[id]);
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
    return {settimane,riassunte:m.totale?.settimane ?? 0,giorni,possibili,nomi:etichetteCasa(m.ruoli,m.equipaggio)};
  }
  dataFoglio(f:FoglioSemplice) {
    return new Date(f.inizio).toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'});
  }
  pieno(i:number,g:number) { return !!(this.segni[i] & (1 << g)); }
  cambia(i:number,g:number) {
    this.segni[i] ^= 1 << g;
    this.foglioVuoto = false;
    this.daSalvare = true;
  }
  /** Scorciatoia per chi riporta i cerchi a mano: tutta la riga con un tocco. */
  riga(i:number) {
    this.segni[i] = this.segni[i] === 127 ? 0 : 127;
    this.foglioVuoto = false;
    this.daSalvare = true;
  }
  conta(n:number) { return n.toString(2).split('1').length - 1; }
  /** Via le risposte degli adulti e le aree già chieste. */
  private dimentica() {
    this.daChiedere = [];
    this.chieste.clear();
    this.risposte = {};
    this.consiglio = [];
  }
  confermaFoglio() {
    const righe = this.lettura!.temi.flatMap(id => etichetteCasa(this.lettura!.ruoli).map((_,p) => this.segni[rigaCasa(id,p)] ?? 0));
    if (!this.foglioVuoto && righe.every(r => r <= 0)) {
      this.foglioVuoto = true;
      return;
    }
    const {tappe,vela,pagina,aiutante,regali,livelli,fatte,gia,equipaggio,vecchio,...m} = this.lettura!;
    // Il foglio può essere di un'altra famiglia: le risposte non passano dall'una all'altra.
    if (this.lettura!.serie !== this.viaggio.attiva?.serie) this.dimentica();
    this.regaloSettimana = -1;
    const segni = [...this.segni];
    const nomi = etichetteCasa(m.ruoli,equipaggio);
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
    this.salva({tappe,vela,regali:regali ?? 0,livelli:livelli ?? nuovoViaggio().livelli,fatte:svolte,gia:gia ?? [],
      attiva:{...m,equipaggio:persone,tema:m.temi[0],segni}});
    this.vai('bilancio');
  }
  /** Avatar dopo la settimana appena chiusa: chi migliora e cosa ha vinto. */
  get migliorati() {
    const m = this.viaggio.attiva;
    const prima = m?.apertura?.punti;
    if (!m?.equipaggio || !prima) return [];
    const nomi = etichetteCasa(m.ruoli,m.equipaggio);
    return m.equipaggio.map((chi,p) => ({chi,nome:nomi[p],cresce:chi.punti > prima[p],
      premio:grado(chi.punti) === grado(prima[p]) ? '' : grado(chi.punti).accessorio}));
  }
  rispondi(esito: Esito) {
    const attiva = this.viaggio.attiva;
    if (!attiva || attiva.esito) return;
    const settimana = this.settimanaChiusa(attiva);
    const {fatte,tappe,gia} = this.viaggio;
    const persone = attiva.equipaggio;
    const nuoveFatte = aggiungiFatte(fatte,settimana,attiva.ruoli);
    // Provata comunque e non riuscita: non è ancora un'abitudine, quindi si torna a proporla.
    const nonRiuscite = settimana.temi.filter(id => statoMare(this.quota(id)) === 2);
    const equipaggio = persone?.map((x,p) => haRispettato(p,settimana,persone.length,attiva.responsabili,attiva.ruoli)
      ? {...x,punti:Math.min(puntiMassimi,x.punti+1)} : x);
    if (equipaggio && this.stessaCasa) this.equipaggio = equipaggio;
    this.salva({...this.viaggio, tappe:tappe+1, fatte:nuoveFatte, gia:gia.filter(id => !nonRiuscite.includes(id)),
      attiva:{...attiva, esito, equipaggio, apertura:{fatte,gia,punti:persone?.map(x => x.punti) ?? []}}});
    this.vai('esito');
  }
  /** Torna alla domanda «com'è stata?»: annulla la chiusura della settimana, tenendo il regalo scelto. */
  private riapri() {
    const m = this.viaggio.attiva;
    if (!m?.esito || !m.apertura) return;
    const {fatte,punti,gia} = m.apertura;
    const equipaggio = m.equipaggio?.map((x,p) => ({...x,punti:punti[p] ?? x.punti}));
    if (equipaggio && this.stessaCasa) this.equipaggio = equipaggio;
    this.salva({...this.viaggio,tappe:this.viaggio.tappe-1,fatte,gia:gia ?? this.viaggio.gia,attiva:{...m,equipaggio,esito:undefined,apertura:undefined}});
  }
  riprova() {
    this.preparaBozza();
    this.vai(this.selezione.length ? 'proposta' : 'scelta');
  }
  /** Schermata di partenza secondo il punto a cui è arrivata la famiglia. */
  private get casa(): Fase {
    return this.viaggio.attiva?.esito ? 'esito' : this.viaggio.attiva ? 'attiva' : this.aBordo ? (this.sondaggioVisto ? 'scelta' : 'sondaggio') : 'equipaggio';
  }
  torna() { this.vai(this.casa); }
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
    return this.schede.map(s => ({titolo:s.titolo, quota:Math.max(0,this.quota(s.i)), motivo:this.motivo(s.i), significato:s.gesto}));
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
    this.dimentica();
    this.classeMancante = false;
    this.sondaggioVisto = false;
    this.vai('equipaggio');
    this.provenienza = undefined;
    this.daSalvare = false;
  }
}
