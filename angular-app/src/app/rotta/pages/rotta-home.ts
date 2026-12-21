import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RdTop } from '../ui';
import { RottaCore, RottaCoreService } from '../core';
import { StatoFamigliaService } from '../stato';

@Component({
  selector: 'rd-home',
  imports: [RouterLink, RdTop],
  template: `
    <div class="rd-shell">
      <rd-top />
      <main class="rd-page">
        <p class="rd-kicker">Comunità Educante Digitale · anteprima</p>
        <h1>Le regole digitali di famiglia, tra due estremi</h1>
        <p class="rd-lead">
          Da una parte le dotazioni di bordo, che valgono per tutte le barche. Dall'altra il pilota, quando le regole
          da sole non bastano. In mezzo, la rotta che sceglie la vostra famiglia.
        </p>

        <div class="rd-grid">
          <section class="rd-card viola">
            <span class="rd-pill viola">🔒 Estremo 1</span>
            <h3 class="mt-2">Dotazioni di bordo</h3>
            <p class="rd-muted mb-2">Valgono per tutte le barche e vengono dalle Raccomandazioni di Milano.</p>
            <a routerLink="/rotta/dotazioni" class="rd-btn viola piccolo">Le dotazioni</a>
          </section>
          <section class="rd-card blu">
            <span class="rd-pill blu">Spazio di scelta</span>
            <h3 class="mt-2">La rotta di famiglia</h3>
            <p class="rd-muted mb-2">3-4 regole per quattro settimane, un diario e un consiglio di bordo.</p>
            <a routerLink="/rotta/carta" class="rd-btn piccolo">Carta nautica</a>
          </section>
          <section class="rd-card arancio">
            <span class="rd-pill arancio">Estremo 2</span>
            <h3 class="mt-2">Pilota a bordo</h3>
            <p class="rd-muted mb-2">Quando serve un aiuto in più: con chi parlarne, senza giudizi.</p>
            <a routerLink="/rotta/pilota" [queryParams]="{ fonte: 'link' }" class="rd-btn arancio piccolo">Serve un pilota</a>
          </section>
        </div>

        <h2>Chi sale a bordo?</h2>
        <div class="rd-grid">
          <a class="rd-card text-decoration-reset" routerLink="/test">
            <h3>👩‍👧 Rotta dei genitori</h3>
            <p class="rd-muted mb-0">Preoccupazioni → scogli → check → carta nautica → stampa e diario.</p>
          </a>
          <a class="rd-card text-decoration-reset" routerLink="/rotta/ragazzi">
            <h3>🧒 Rotta dei ragazzi</h3>
            <p class="rd-muted mb-0">Le loro risposte sono loro: le vedete solo se vi mostrano la loro mappa.</p>
          </a>
          <a class="rd-card text-decoration-reset" routerLink="/rotta/confronto">
            <h3>🗺️ Confronto delle mappe</h3>
            <p class="rd-muted mb-0">Dove la pensate uguale e dove vedete cose diverse.</p>
          </a>
          <a class="rd-card text-decoration-reset" routerLink="/rotta/stampe">
            <h3>🖨️ Kit di carta</h3>
            <p class="rd-muted mb-0">Diario A4, carte, plancia e Bussola di bordo: la versione offline.</p>
          </a>
        </div>

        @if (rottaAttiva(); as rotta) {
          <section class="rd-card blu">
            <h3>In navigazione: rotta {{ rotta.numero }} verso «{{ rotta.destinazione }}»</h3>
            <p class="rd-muted">Settimana {{ settimana() }} di 4 · {{ rotta.righe.length }} regole nel diario.</p>
            <div class="rd-azioni">
              <a routerLink="/rotta/diario" class="rd-btn piccolo">Segna il diario</a>
              <a routerLink="/rotta/punto-nave" class="rd-btn ghost piccolo">Punto nave e consiglio di bordo</a>
            </div>
          </section>
        }

        @if (core(); as c) {
          <p class="rd-muted mt-4">⚠️ {{ c.stato }}</p>
        }
        <p class="rd-muted">
          Nessun account e nessun dato che esce: tutto resta in questo browser (e sulla carta del diario).
          <button class="btn btn-link btn-sm p-0 align-baseline" (click)="cancella()">Cancella i dati di questo dispositivo</button>
        </p>
      </main>
    </div>
  `,
  styles: `.text-decoration-reset { text-decoration: none; color: inherit; display: block; } .text-decoration-reset:hover { border-color: var(--rd-blu); }`,
})
export class RottaHome {
  private coreService = inject(RottaCoreService);
  private statoService = inject(StatoFamigliaService);
  readonly core = signal<RottaCore | null>(null);
  readonly rottaAttiva = computed(() => {
    const stato = this.statoService.stato();
    const rotta = stato?.rotte[stato.rotte.length - 1];
    return rotta && !rotta.completata ? rotta : null;
  });
  readonly settimana = computed(() => {
    const rotta = this.rottaAttiva();
    return rotta ? Math.min(4, rotta.settimane.filter(s => s.chiusa).length + 1) : 0;
  });

  constructor() {
    this.coreService.carica().then(core => this.core.set(core)).catch(() => this.core.set(null));
  }

  cancella(): void {
    if (confirm('Cancellare diario, rotte e stato di famiglia salvati in questo browser?')) this.statoService.cancellaTutto();
  }
}
