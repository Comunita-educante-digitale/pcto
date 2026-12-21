import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RdTop } from '../ui';
import { RottaCore, RottaCoreService } from '../core';
import { Mare, NOMI_MARE, SETTIMANE_PER_ROTTA, StatoFamigliaService, areePersistenti, calcolaMare, settimanaVuota } from '../stato';
import { Attivita, DataService, Regola } from '../../services/data.service';

@Component({
  selector: 'rd-punto-nave',
  imports: [RouterLink, FormsModule, RdTop],
  template: `
    <div class="rd-shell">
      <rd-top sottotitolo="Punto nave e consiglio di bordo" />
      <main class="rd-page">
        @if (!rotta() || !settimana()) {
          <h1>Punto nave</h1>
          <p class="rd-lead">Nessuna rotta in corso.</p>
          <a routerLink="/rotta/carta" class="rd-btn">Crea la carta nautica</a>
        } @else {
          @let r = rotta()!;
          @let s = settimana()!;
          <p class="rd-kicker">Rotta {{ r.numero }} · settimana {{ s.numero }} di 4</p>
          <h1>Punto nave</h1>
          <p class="rd-lead">Com'era, com'è. Nessuna percentuale: solo il mare della famiglia.</p>

          @for (riga of r.righe; track riga.id) {
            <div class="rd-card d-flex flex-wrap justify-content-between gap-2" [class.viola]="riga.id.startsWith('dot-')">
              <strong>{{ riga.icona }} {{ riga.regola }}</strong>
              <span>
                @if (precedente()?.mare?.[riga.id] != null) {
                  <span class="rd-mare" [class]="'rd-mare m' + precedente()!.mare![riga.id]">{{ nomiMare[precedente()!.mare![riga.id]] }}</span> →
                }
                <span class="rd-mare" [class]="'rd-mare m' + mare()[riga.id]">{{ nomiMare[mare()[riga.id]] }}</span>
              </span>
            </div>
          }

          @if (salpataMancante().length) {
            <section class="rd-card viola">
              <h3>Dal controllo di salpata</h3>
              <p class="mb-1">Da parlarne insieme, senza penalità:</p>
              <ul class="mb-0">@for (c of salpataMancante(); track c) { <li>{{ c }}</li> }</ul>
            </section>
          }

          @if (persistenti().length) {
            <section class="rd-card arancio">
              <span class="rd-pill arancio">Regola dei tre consigli</span>
              <p class="mt-2 mb-2">Da tre consigli di bordo il mare resta agitato in un'area dove avevate già notato dei segnali. Forse è il momento di prendere a bordo un pilota.</p>
              <a routerLink="/rotta/pilota" [queryParams]="{ fonte: 'consiglio', aree: persistentiAree().join(',') }" class="rd-btn arancio piccolo">Serve un pilota</a>
            </section>
          }

          <h2>Consiglio di bordo · 15 minuti, tutti intorno al diario</h2>
          <section class="rd-card">
            @if (livello() >= 3 && figli().length) {
              <label class="d-block mb-3">
                <strong>Capitano della settimana</strong> (conduce il consiglio)
                <select [(ngModel)]="capitano" class="mt-1">
                  @for (f of figli(); track f) { <option [value]="f">{{ f }}</option> }
                </select>
              </label>
            } @else {
              <p class="rd-muted">Livello del timone: {{ nomeLivello() }}. {{ descrizioneLivello() }}</p>
            }
            <ol class="mb-2">
              <li>Ognuno legge la propria riga.</li>
              <li>Si guarda il mare di ogni regola, com'era e com'è.</li>
              <li>Si decide <strong>una sola cosa da cambiare</strong> (o di tenere tutto così).</li>
              <li>Si pesca la carta Barile.</li>
            </ol>
            <label class="d-block"><strong>Una cosa da cambiare</strong>
              <select [(ngModel)]="daCambiare" class="mt-1">
                <option value="">Teniamo tutto così</option>
                @for (riga of regoleScelte(); track riga.id) { <option [value]="riga.id">Cambiamo «{{ riga.regola }}»</option> }
              </select>
            </label>
            @if (daCambiare) {
              <label class="d-block mt-2">Con quale regola?
                <select [(ngModel)]="nuovaRegola" class="mt-1">
                  <option value="">Scegliete…</option>
                  @for (nome of alternative(); track nome) { <option [value]="nome">{{ nome }}</option> }
                </select>
              </label>
              <p class="rd-muted mt-1 mb-0">Cambiare una regola è una vittoria: l'adattamento è proprio il risultato che si cerca.</p>
            }
          </section>

          @if (barile(); as b) {
            <section class="rd-card blu">
              <span class="rd-pill blu">🛢️ Carta Barile</span>
              <h3 class="mt-2">{{ b.nome }}</h3>
              <p class="mb-1">{{ b.descrizione }}</p>
              <button class="rd-btn ghost piccolo" (click)="pesca()">Pesca un'altra carta</button>
            </section>
          }

          <div class="rd-azioni">
            <button class="rd-btn" (click)="chiudi()" [disabled]="!!daCambiare && !nuovaRegola">
              {{ s.numero >= 4 ? 'Chiudi la rotta e guarda la traversata' : 'Chiudi la settimana e guarda la traversata' }}
            </button>
            <a routerLink="/rotta/diario" class="rd-btn ghost">Torna al diario</a>
          </div>
        }
      </main>
    </div>
  `,
})
export class PuntoNave {
  private statoService = inject(StatoFamigliaService);
  private coreService = inject(RottaCoreService);
  private dataService = inject(DataService);
  private router = inject(Router);

  readonly nomiMare = NOMI_MARE;
  readonly core = signal<RottaCore | null>(null);
  private regole = signal<Record<string, Regola>>({});
  private attivita = signal<Attivita[]>([]);
  readonly barile = signal<Attivita | null>(null);
  capitano = '';
  daCambiare = '';
  nuovaRegola = '';

  readonly rotta = computed(() => {
    const stato = this.statoService.stato();
    const rotta = stato?.rotte[stato.rotte.length - 1];
    return rotta && !rotta.completata ? rotta : null;
  });
  readonly settimana = computed(() => this.rotta()?.settimane.find(s => !s.chiusa) ?? null);
  readonly precedente = computed(() => {
    const s = this.settimana();
    return s ? this.rotta()?.settimane.find(x => x.numero === s.numero - 1) ?? null : null;
  });
  readonly mare = computed<Record<string, Mare>>(() => {
    const r = this.rotta();
    const s = this.settimana();
    const equipaggio = this.statoService.stato()?.equipaggio || [];
    return r && s ? Object.fromEntries(r.righe.map(riga => [riga.id, calcolaMare(s, riga, equipaggio)])) : {};
  });
  readonly salpataMancante = computed(() => Object.entries(this.settimana()?.salpata || {}).filter(([, ok]) => !ok).map(([c]) => c));
  readonly regoleScelte = computed(() => (this.rotta()?.righe || []).filter(r => !r.id.startsWith('dot-')));
  readonly alternative = computed(() => {
    const presenti = new Set(this.regoleScelte().map(r => r.regola));
    const nelleDotazioni = new Set((this.core()?.dotazioni || []).flatMap(d => d.regole_db));
    return Object.keys(this.regole()).filter(n => !presenti.has(n) && !nelleDotazioni.has(n)).sort();
  });
  readonly figli = computed(() => (this.statoService.stato()?.equipaggio || []).filter(m => m.ruolo === 'figlio').map(m => m.nome));
  readonly livello = computed(() => this.statoService.livello());
  readonly nomeLivello = computed(() => this.core()?.livelli_timone.find(l => l.livello === this.livello())?.nome || '');
  readonly descrizioneLivello = computed(() => this.core()?.livelli_timone.find(l => l.livello === this.livello())?.descrizione || '');

  /** Persistenza: mare agitato per tre consigli in un'area con segnali cumulativi già notati. */
  readonly persistentiAree = computed(() => {
    const r = this.rotta();
    const s = this.settimana();
    const cumulative = new Set(this.statoService.stato()?.areeCumulative || []);
    if (!r || !s) return [];
    const simulata = { ...r, settimane: r.settimane.map(x => (x.numero === s.numero ? { ...x, chiusa: true, mare: this.mare() } : x)) };
    const aree = areePersistenti(simulata).filter(a => cumulative.has(a));
    const core = this.core();
    return core ? core.segnali.filter(a => aree.includes(a.categoria)).map(a => a.id) : [];
  });
  readonly persistenti = computed(() => this.persistentiAree());

  constructor() {
    this.coreService.carica().then(core => this.core.set(core));
    this.dataService.getAppData().then(({ data }) => {
      this.regole.set(data.rules);
      this.attivita.set(Object.values(data.activities));
      this.pesca();
    });
    this.capitano = this.figli()[0] || '';
  }

  pesca(): void {
    const regole = new Set(this.regoleScelte().map(r => r.regola));
    const tutte = this.attivita();
    const collegate = tutte.filter(a => regole.has(a.regola));
    const mazzo = collegate.length ? collegate : tutte;
    if (mazzo.length) this.barile.set(mazzo[Math.floor(Math.random() * mazzo.length)]);
  }

  chiudi(): void {
    const core = this.core();
    const s = this.settimana();
    if (!s) return;
    const mare = this.mare();
    const regole = this.regole();
    this.statoService.aggiorna(stato => {
      const rotta = stato.rotte[stato.rotte.length - 1];
      const settimana = rotta.settimane.find(x => x.numero === s.numero)!;
      settimana.mare = mare;
      settimana.chiusa = true;
      const premi = core?.premi || [];
      settimana.premio = premi.length ? premi[stato.premi.length % premi.length] : undefined;
      if (settimana.premio) stato.premi.push(settimana.premio);

      if (this.daCambiare && this.nuovaRegola) {
        const riga = rotta.righe.find(r => r.id === this.daCambiare);
        if (riga) {
          settimana.consiglio = { cambio: { da: riga.regola, a: this.nuovaRegola }, capitano: this.capitano || undefined };
          const nuova = regole[this.nuovaRegola];
          riga.regola = this.nuovaRegola;
          riga.icona = nuova?.icona || '📌';
          riga.descrizione = nuova?.descrizione || '';
          riga.categoria = nuova?.categorie[0] || riga.categoria;
        }
      } else {
        settimana.consiglio = { capitano: this.capitano || undefined };
      }

      if (settimana.numero >= SETTIMANE_PER_ROTTA) {
        rotta.completata = true;
      } else {
        rotta.settimane.push(settimanaVuota(settimana.numero + 1, rotta.righe, stato.equipaggio.length, Object.keys(settimana.salpata)));
      }
    });
    this.router.navigate(['/rotta/traversata'], { queryParams: { settimana: s.numero } });
  }
}
