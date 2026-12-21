import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { jsPDF } from 'jspdf';
import { RdTop } from '../ui';
import { RottaCore, RottaCoreService } from '../core';
import { Riga, Rotta, StatoFamiglia, StatoFamigliaService, settimanaVuota } from '../stato';
import { carteDelKit, paginaBussola, paginaCarta, paginaDiario, paginaPlancia, pagineCarte } from '../stampe';
import { DataService, Regola } from '../../services/data.service';

@Component({
  selector: 'rd-stampe',
  imports: [RouterLink, FormsModule, RdTop],
  template: `
    <div class="rd-shell">
      <rd-top sottotitolo="Stampe e kit di carta" />
      <main class="rd-page">
        <h1>Stampe e kit di carta</h1>
        <p class="rd-lead">
          La versione di carta è la porta d'ingresso: stesso diario, stesse carte, stessa Bussola. Chi fotografa il diario
          entra nella versione ibrida senza cambiare niente.
        </p>

        <div class="rd-grid">
          <section class="rd-card">
            <h3>📓 Diario della settimana</h3>
            <p class="rd-muted">A4 con QR e quattro quadrati agli angoli, per la lettura della foto.</p>
            <button class="rd-btn piccolo" [disabled]="!rotta()" (click)="diario()">Scarica</button>
            @if (!rotta()) { <p class="rd-muted mt-2 mb-0">Serve una <a routerLink="/rotta/carta">carta nautica</a>.</p> }
          </section>
          <section class="rd-card">
            <h3>🗺️ Carta nautica</h3>
            <p class="rd-muted">Dotazioni in viola, le regole della rotta e la destinazione.</p>
            <button class="rd-btn piccolo" [disabled]="!rotta()" (click)="carta()">Scarica</button>
          </section>
          <section class="rd-card arancio">
            <h3>🧭 Bussola di bordo</h3>
            <p class="rd-muted">«Se il mare resta agitato»: segnali, regola dei tre consigli, contatti.</p>
            <button class="rd-btn arancio piccolo" (click)="bussola()">Scarica</button>
          </section>
          <section class="rd-card">
            <h3>🃏 Carte fronte/retro</h3>
            <p class="rd-muted">Dotazioni, Risorse {{ rotta() ? 'della rotta' : '(tutte le regole)' }} e carte competenza.</p>
            <button class="rd-btn piccolo" (click)="carte()">Scarica</button>
          </section>
          <section class="rd-card">
            <h3>⛵ Plancia</h3>
            <p class="rd-muted">A4 orizzontale: dodici tappe, tre consigli di bordo, porto del pilota.</p>
            <button class="rd-btn piccolo" (click)="plancia()">Scarica</button>
          </section>
          <section class="rd-card viola">
            <h3>📦 Kit offline completo</h3>
            <p class="rd-muted">Bussola, carte, plancia e un diario da compilare a mano: fotocopiabile, senza app.</p>
            <button class="rd-btn viola piccolo" (click)="kit()">Scarica il kit</button>
          </section>
        </div>

        <h2>I contatti della vostra comunità</h2>
        <p class="rd-muted">Finiscono nella Bussola di bordo e nella schermata del pilota. Restano in questo browser.</p>
        <section class="rd-card">
          @for (c of contatti(); track $index; let i = $index) {
            <p class="mb-1"><strong>{{ c.nome }}</strong> {{ c.telefono }} <span class="rd-muted">{{ c.note }}</span>
              <button class="btn btn-sm btn-link" (click)="togliContatto(i)">togli</button></p>
          }
          @if (core(); as cc) {
            <div class="row g-2 mt-1">
              <div class="col-md-3"><select [(ngModel)]="nuovo.tipo">@for (t of cc.contatti_locali_tipi; track t.id) { <option [value]="t.id">{{ t.nome }}</option> }</select></div>
              <div class="col-md-3"><input class="rd-input" [(ngModel)]="nuovo.nome" placeholder="Nome" maxlength="40" /></div>
              <div class="col-md-2"><input class="rd-input" [(ngModel)]="nuovo.telefono" placeholder="Telefono" maxlength="20" /></div>
              <div class="col-md-3"><input class="rd-input" [(ngModel)]="nuovo.note" placeholder="Orari, note" maxlength="60" /></div>
              <div class="col-md-1"><button class="rd-btn piccolo w-100" (click)="aggiungiContatto()" [disabled]="!nuovo.nome.trim()">+</button></div>
            </div>
          }
        </section>
      </main>
    </div>
  `,
})
export class Stampe {
  private coreService = inject(RottaCoreService);
  private dataService = inject(DataService);
  private statoService = inject(StatoFamigliaService);

  readonly core = signal<RottaCore | null>(null);
  private regole = signal<Record<string, Regola>>({});
  readonly rotta = computed(() => {
    const stato = this.statoService.stato();
    const r = stato?.rotte[stato.rotte.length - 1];
    return r && !r.completata ? r : null;
  });
  readonly contatti = computed(() => this.statoService.stato()?.contattiLocali || []);
  nuovo = { tipo: 'pediatra', nome: '', telefono: '', note: '' };

  constructor() {
    this.coreService.carica().then(core => this.core.set(core));
    this.dataService.getAppData().then(({ data }) => this.regole.set(data.rules));
  }

  private async pronto(): Promise<RottaCore> {
    return this.core() || (await this.coreService.carica());
  }

  private settimanaCorrente(rotta: Rotta) {
    return rotta.settimane.find(s => !s.chiusa) || rotta.settimane[rotta.settimane.length - 1];
  }

  async diario(): Promise<void> {
    const core = await this.pronto();
    const stato = this.statoService.stato();
    const rotta = this.rotta();
    if (!stato || !rotta) return;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    paginaDiario(doc, stato, rotta, this.settimanaCorrente(rotta), core);
    doc.save(`diario-rotta${rotta.numero}-settimana${this.settimanaCorrente(rotta).numero}.pdf`);
  }

  async carta(): Promise<void> {
    const core = await this.pronto();
    const stato = this.statoService.stato();
    const rotta = this.rotta();
    if (!stato || !rotta) return;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    paginaCarta(doc, stato, rotta, core);
    doc.save('carta-nautica-di-famiglia.pdf');
  }

  async bussola(): Promise<void> {
    const core = await this.pronto();
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    paginaBussola(doc, this.statoService.stato(), core);
    doc.save('bussola-di-bordo.pdf');
  }

  private regoleDelleCarte(): Regola[] {
    const tutte = this.regole();
    const rotta = this.rotta();
    if (rotta) return rotta.righe.map(r => tutte[r.regola]).filter((r): r is Regola => !!r);
    return Object.values(tutte);
  }

  async carte(): Promise<void> {
    const core = await this.pronto();
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    pagineCarte(doc, carteDelKit(core, this.regoleDelleCarte(), this.statoService.stato()?.fascia || 'primaria'), true);
    doc.save('carte-rotta-digitale.pdf');
  }

  async plancia(): Promise<void> {
    const core = await this.pronto();
    const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
    doc.deletePage(1);
    paginaPlancia(doc, core, this.rotta());
    doc.save('plancia-rotta-digitale.pdf');
  }

  /** Kit offline: niente dati della famiglia, diario con righe da scrivere a mano. */
  async kit(): Promise<void> {
    const core = await this.pronto();
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    paginaBussola(doc, this.statoService.stato(), core);
    doc.addPage();
    const vuoto = '______________________';
    const righe: Riga[] = [
      { id: 'dot-D3', regola: core.dotazioni.find(d => d.azione)?.controlli[0] || 'Sonno protetto', icona: '', descrizione: '', categoria: 'salute-fisica', vale_per: 'tutti' },
      ...[1, 2, 3].map(i => ({ id: 'r' + i, regola: vuoto, icona: '', descrizione: '', categoria: '', vale_per: 'tutti' as const })),
    ];
    const stato: StatoFamiglia = {
      versione: 1, id: 'kitcar', fascia: 'primaria', rotte: [], premi: [], pilotaABordo: [], areeCumulative: [], contattiLocali: [],
      equipaggio: [1, 2, 3, 4].map(() => ({ nome: '__________', ruolo: 'genitore' as const })),
    };
    const controlli = core.dotazioni.filter(d => !d.azione).flatMap(d => d.controlli);
    const rotta: Rotta = { numero: 1, destinazione: vuoto, inizio: '', righe, settimane: [], completata: false };
    paginaDiario(doc, stato, rotta, settimanaVuota(1, righe, 4, controlli), core);
    doc.addPage();
    pagineCarte(doc, carteDelKit(core, Object.values(this.regole()), 'primaria'), true);
    paginaPlancia(doc, core, null);
    doc.save('kit-offline-rotta-digitale.pdf');
  }

  aggiungiContatto(): void {
    if (!this.statoService.stato()) this.statoService.crea('primaria', []);
    const contatto = { ...this.nuovo, nome: this.nuovo.nome.trim() };
    this.statoService.aggiorna(s => s.contattiLocali.push(contatto));
    this.nuovo = { tipo: this.nuovo.tipo, nome: '', telefono: '', note: '' };
  }

  togliContatto(i: number): void {
    this.statoService.aggiorna(s => s.contattiLocali.splice(i, 1));
  }
}
