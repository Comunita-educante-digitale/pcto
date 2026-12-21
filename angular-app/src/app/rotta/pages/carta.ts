import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RdTop } from '../ui';
import { Fascia, RottaCore, RottaCoreService } from '../core';
import { MAX_RIGHE, Membro, Riga, StatoFamigliaService, settimanaVuota } from '../stato';
import { DataService, Regola } from '../../services/data.service';

interface Proposta {
  nome: string;
  icona: string;
  descrizione: string;
  categoria: string;
  consigliata: boolean;
  competenza: boolean;
}

const DESTINAZIONI = ['Cene senza telefono', 'Sere più tranquille', 'Più tempo all\'aperto', 'Meno litigi sullo spegnere', 'Più cose fatte insieme'];

@Component({
  selector: 'rd-carta',
  imports: [RouterLink, FormsModule, RdTop],
  template: `
    <div class="rd-shell">
      <rd-top sottotitolo="Carta nautica di famiglia" />
      <main class="rd-page">
        <p class="rd-kicker">Porto 4 · Carta nautica</p>
        <h1>La carta nautica di famiglia</h1>
        <p class="rd-lead">Una rotta di quattro settimane, con 3-4 regole al massimo. Alla fine si cambia rotta: le regole che hanno retto escono dal diario, perché sono diventate abitudini.</p>

        @if (rottaInCorso(); as r) {
          <section class="rd-card blu">
            <h3>Siete già in navigazione verso «{{ r.destinazione }}»</h3>
            <p class="rd-muted">Una nuova carta nautica chiude la rotta in corso.</p>
            <a routerLink="/rotta/diario" class="rd-btn piccolo">Torna al diario</a>
          </section>
        }

        <h2>1. L'equipaggio</h2>
        <section class="rd-card">
          <div class="d-flex gap-2 mb-2">
            <button class="rd-btn piccolo" [class.ghost]="fascia() !== 'primaria'" (click)="fascia.set('primaria')">4ª-5ª primaria</button>
            <button class="rd-btn piccolo" [class.ghost]="fascia() !== 'medie'" (click)="fascia.set('medie')">Medie</button>
          </div>
          @for (m of equipaggio(); track $index; let i = $index) {
            <div class="d-flex gap-2 mb-2 align-items-center">
              <input class="rd-input" [ngModel]="m.nome" (ngModelChange)="rinomina(i, $event)" maxlength="16" placeholder="Nome o soprannome" />
              <select [ngModel]="m.ruolo" (ngModelChange)="cambiaRuolo(i, $event)" style="max-width: 9rem">
                <option value="genitore">genitore</option>
                <option value="figlio">figlio/a</option>
              </select>
              <button class="btn btn-sm btn-outline-secondary" (click)="togli(i)" [disabled]="equipaggio().length <= 2" title="Togli">✕</button>
            </div>
          }
          @if (equipaggio().length < 6) {
            <button class="rd-btn ghost piccolo" (click)="aggiungi()">+ Aggiungi qualcuno</button>
          }
          <p class="rd-muted mt-2 mb-0">Ognuno segna la propria riga nel diario. Bastano nomi o soprannomi: non escono dal dispositivo e non finiscono nel QR.</p>
        </section>

        <h2>2. Dotazioni di bordo</h2>
        @if (core(); as c) {
          <section class="rd-card viola">
            @for (d of c.dotazioni; track d.id) {
              <p class="mb-1"><span class="rd-lucchetto">🔒</span> <strong>{{ d.nome }}</strong>: {{ fascia() === 'medie' ? d.medie : d.primaria }}</p>
            }
            <p class="rd-muted mb-0 mt-2">Già sulla carta: il sonno si segna ogni giorno nel diario, le altre si verificano nel controllo di salpata.</p>
          </section>
        }

        <h2>3. Le regole di questa rotta ({{ scelte().length }}/{{ max }})</h2>
        @if (pilota()) {
          <section class="rd-card arancio">
            <p class="mb-0">🛟 Pilota a bordo: l'app non propone regole. Se volete, potete sceglierle voi qui sotto.</p>
          </section>
        }
        @for (p of proposte(); track p.nome) {
          <button class="rd-scelta" [class.attiva]="scelta(p.nome)" [disabled]="!scelta(p.nome) && scelte().length >= max" (click)="alterna(p)">
            {{ p.icona }} <strong>{{ p.nome }}</strong>
            @if (p.consigliata) { <span class="rd-pill blu ms-1">dal vostro test</span> }
            @if (p.competenza) { <span class="rd-pill blu ms-1">competenza</span> }
            <br /><span class="rd-muted">{{ p.descrizione }}</span>
          </button>
          @if (scelta(p.nome)) {
            <div class="d-flex gap-2 ms-3 mb-2 align-items-center">
              <span class="rd-muted">Chi la segue:</span>
              @for (v of valePer; track v.id) {
                <button class="rd-btn piccolo" [class.ghost]="valeDi(p.nome) !== v.id" (click)="impostaVale(p.nome, v.id)">{{ v.nome }}</button>
              }
            </div>
          }
        }

        <h2>4. La destinazione</h2>
        <section class="rd-card">
          <input class="rd-input" [(ngModel)]="destinazione" maxlength="40" placeholder="Dove volete arrivare in quattro settimane?" />
          <div class="d-flex flex-wrap gap-2 mt-2">
            @for (d of destinazioni; track d) {
              <button class="rd-btn ghost piccolo" (click)="destinazione = d">{{ d }}</button>
            }
          </div>
        </section>

        <div class="rd-azioni">
          <button class="rd-btn" [disabled]="!pronta()" (click)="salpa()">⛵ Salpiamo</button>
          <a routerLink="/rotta/dotazioni" class="rd-btn ghost">Perché le dotazioni</a>
        </div>
        @if (!pronta()) {
          <p class="rd-muted mt-2">Servono almeno una regola e due persone con un nome.</p>
        }
      </main>
    </div>
  `,
})
export class CartaNautica {
  private coreService = inject(RottaCoreService);
  private dataService = inject(DataService);
  private statoService = inject(StatoFamigliaService);
  private router = inject(Router);

  readonly max = MAX_RIGHE;
  readonly destinazioni = DESTINAZIONI;
  readonly valePer = [
    { id: 'tutti' as const, nome: 'tutti' },
    { id: 'figli' as const, nome: 'figli' },
    { id: 'genitori' as const, nome: 'genitori' },
  ];
  readonly core = signal<RottaCore | null>(null);
  private regole = signal<Record<string, Regola>>({});
  private consigliate: string[] = this.leggiProposte();

  readonly fascia = signal<Fascia>(this.statoService.stato()?.fascia || 'primaria');
  readonly equipaggio = signal<Membro[]>(
    this.statoService.stato()?.equipaggio?.length
      ? this.statoService.stato()!.equipaggio
      : [{ nome: 'Mamma', ruolo: 'genitore' }, { nome: 'Papà', ruolo: 'genitore' }, { nome: '', ruolo: 'figlio' }],
  );
  readonly scelte = signal<{ nome: string; vale: Riga['vale_per'] }[]>([]);
  destinazione = '';

  readonly pilota = computed(() => (this.statoService.stato()?.pilotaABordo.length || 0) > 0);
  readonly rottaInCorso = computed(() => {
    const rotte = this.statoService.stato()?.rotte || [];
    const ultima = rotte[rotte.length - 1];
    return ultima && !ultima.completata ? ultima : null;
  });

  readonly proposte = computed<Proposta[]>(() => {
    const core = this.core();
    if (!core) return [];
    const nelleDotazioni = new Set(core.dotazioni.flatMap(d => d.regole_db));
    const consigliate = this.pilota() ? new Set<string>() : new Set(this.consigliate);
    const regole: Proposta[] = Object.values(this.regole())
      .filter(r => !nelleDotazioni.has(r.nome))
      .map(r => ({ nome: r.nome, icona: r.icona, descrizione: r.descrizione, categoria: r.categorie[0] || '', consigliata: consigliate.has(r.nome), competenza: false }));
    const competenze: Proposta[] = core.carte_competenza.map(c => ({ nome: c.nome, icona: c.icona, descrizione: c.descrizione, categoria: 'competenze', consigliata: false, competenza: true }));
    return [...regole.filter(r => r.consigliata), ...competenze, ...regole.filter(r => !r.consigliata)];
  });

  readonly pronta = computed(() =>
    this.scelte().length > 0 && this.equipaggio().filter(m => m.nome.trim()).length >= 2 && !!this.core(),
  );

  constructor() {
    this.coreService.carica().then(core => this.core.set(core));
    this.dataService.getAppData().then(({ data }) => this.regole.set(data.rules));
  }

  private leggiProposte(): string[] {
    try {
      return JSON.parse(sessionStorage.getItem('pcto:semplice:proposte') || '[]');
    } catch {
      return [];
    }
  }

  rinomina(i: number, nome: string): void {
    this.equipaggio.update(e => e.map((m, j) => (j === i ? { ...m, nome } : m)));
  }

  cambiaRuolo(i: number, ruolo: Membro['ruolo']): void {
    this.equipaggio.update(e => e.map((m, j) => (j === i ? { ...m, ruolo } : m)));
  }

  aggiungi(): void {
    this.equipaggio.update(e => [...e, { nome: '', ruolo: 'figlio' }]);
  }

  togli(i: number): void {
    this.equipaggio.update(e => e.filter((_, j) => j !== i));
  }

  scelta(nome: string): boolean {
    return this.scelte().some(s => s.nome === nome);
  }

  valeDi(nome: string): string {
    return this.scelte().find(s => s.nome === nome)?.vale || 'tutti';
  }

  alterna(p: Proposta): void {
    if (this.scelta(p.nome)) this.scelte.update(s => s.filter(x => x.nome !== p.nome));
    else if (this.scelte().length < MAX_RIGHE) this.scelte.update(s => [...s, { nome: p.nome, vale: 'tutti' }]);
  }

  impostaVale(nome: string, vale: Riga['vale_per']): void {
    this.scelte.update(s => s.map(x => (x.nome === nome ? { ...x, vale } : x)));
  }

  salpa(): void {
    const core = this.core()!;
    const equipaggio = this.equipaggio().filter(m => m.nome.trim()).map(m => ({ ...m, nome: m.nome.trim() }));
    const proposte = new Map(this.proposte().map(p => [p.nome, p]));
    const sonno = core.dotazioni.find(d => d.azione);
    const righe: Riga[] = [];
    if (sonno) {
      righe.push({ id: 'dot-' + sonno.id, regola: sonno.controlli[0], icona: sonno.icona, descrizione: sonno.nome + ' (dotazione)', categoria: 'salute-fisica', vale_per: 'tutti' });
    }
    this.scelte().forEach((s, i) => {
      const p = proposte.get(s.nome);
      righe.push({ id: 'r' + (i + 1), regola: s.nome, icona: p?.icona || '📌', descrizione: p?.descrizione || '', categoria: p?.categoria || '', vale_per: s.vale });
    });
    const controlli = core.dotazioni.filter(d => !d.azione).flatMap(d => d.controlli);

    this.statoService.crea(this.fascia(), equipaggio);
    this.statoService.aggiorna(stato => {
      const precedente = stato.rotte[stato.rotte.length - 1];
      if (precedente && !precedente.completata) precedente.completata = true;
      stato.rotte.push({
        numero: stato.rotte.length + 1,
        destinazione: this.destinazione.trim() || 'Una rotta di famiglia',
        inizio: new Date().toISOString().slice(0, 10),
        righe,
        settimane: [settimanaVuota(1, righe, equipaggio.length, controlli)],
        completata: false,
      });
    });
    try { sessionStorage.removeItem('pcto:semplice:proposte'); } catch { /* niente */ }
    this.router.navigate(['/rotta/diario']);
  }
}
