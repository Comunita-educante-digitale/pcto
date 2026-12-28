import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RdTop } from '../ui';
import { DomandaSegnale, Risposta, RottaCore, RottaCoreService, valutaSegnali } from '../core';
import { StatoFamigliaService } from '../stato';

/**
 * Check dei genitori: le otto domande-segnale nuove, dopo il test.
 * Nessun punteggio: se emerge un segnale immediato o cumulativo si apre
 * prima la schermata del pilota, poi (se la famiglia vuole) le regole.
 */
@Component({
  selector: 'rd-check',
  imports: [RdTop],
  template: `
    <div class="rd-shell">
      <rd-top sottotitolo="Check dei genitori" />
      <main class="rd-page">
        <p class="rd-kicker">Porto 3 · Check</p>
        <h1>Ancora qualche domanda</h1>
        <p class="rd-lead">
          Servono a capire se, oltre alle regole, può essere utile un aiuto in più. Nessun punteggio, e le risposte
          restano su questo dispositivo.
        </p>
        @if (domanda(); as d) {
          <div class="rd-progress"><span [style.width.%]="(indice() / domande().length) * 100"></span></div>
          <section class="rd-card">
            <p class="rd-muted mb-1">Domanda {{ indice() + 1 }} di {{ domande().length }}</p>
            <h2 class="mt-0">{{ d.testo }}</h2>
            <button class="rd-scelta" (click)="rispondi(d, 'si')">Sì</button>
            <button class="rd-scelta" (click)="rispondi(d, 'no')">No</button>
            <button class="rd-scelta" (click)="rispondi(d, 'salta')">{{ d.sensibile ? 'Preferisco non rispondere' : 'Non lo so' }}</button>
          </section>
        } @else if (core()) {
          <p>Un momento…</p>
        }
      </main>
    </div>
  `,
})
export class CheckGenitori {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private coreService = inject(RottaCoreService);
  private statoService = inject(StatoFamigliaService);

  readonly core = signal<RottaCore | null>(null);
  readonly indice = signal(0);
  readonly domande = computed<DomandaSegnale[]>(() => (this.core()?.domande_segnale || []).filter(d => !d.solo_missioni));
  readonly domanda = computed(() => this.domande()[this.indice()] ?? null);
  private notati = new Set((this.route.snapshot.queryParamMap.get('segnali') || '').split(',').filter(Boolean));

  constructor() {
    this.coreService.carica().then(core => this.core.set(core));
  }

  rispondi(domanda: DomandaSegnale, risposta: Risposta): void {
    if (risposta === 'si') this.notati.add(domanda.id);
    this.indice.update(i => i + 1);
    if (this.indice() >= this.domande().length) this.concludi();
  }

  private concludi(): void {
    const core = this.core()!;
    const segnali = [...this.notati];
    const params = this.route.snapshot.queryParamMap;
    const regole = params.get('regole') || '[]';
    const categorie = params.get('categorie');

    // Aree con almeno un segnale cumulativo: servono alla regola della persistenza nel diario.
    const cumulative = core.segnali.filter(a => a.tipo === 'cumulativo' && a.segnali.some(s => this.notati.has(s))).map(a => a.categoria);
    if (cumulative.length) {
      if (!this.statoService.stato()) this.statoService.crea('primaria', []);
      this.statoService.aggiorna(stato => (stato.areeCumulative = [...new Set([...stato.areeCumulative, ...cumulative])]));
    }

    const esito = valutaSegnali(core, segnali);
    const queryParams: Record<string, string> = { regole };
    if (categorie) queryParams['categorie'] = categorie;
    if (esito.livello !== 'nessuno') {
      this.router.navigate(['/rotta/pilota'], { queryParams: { ...queryParams, fonte: 'check', segnali: segnali.join(',') } });
    } else {
      this.router.navigate(['/test-risultati'], { queryParams });
    }
  }
}
