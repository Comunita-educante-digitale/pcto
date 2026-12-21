import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RdTop } from '../ui';
import { Fascia, RottaCore, RottaCoreService } from '../core';

@Component({
  selector: 'rd-dotazioni',
  imports: [RouterLink, RdTop],
  template: `
    <div class="rd-shell">
      <rd-top sottotitolo="Dotazioni di bordo" />
      <main class="rd-page">
        <span class="rd-pill viola">🔒 Valgono per tutte le barche</span>
        <h1 class="mt-2">Dotazioni di bordo</h1>
        <p class="rd-lead">
          Come per le barche, le dotazioni sono graduate per distanza dalla costa: qui per età. Nessuno le «gioca»:
          si controllano prima di salpare. Ognuna porta il suo perché e la Raccomandazione da cui viene.
        </p>
        <div class="d-flex gap-2 mb-3">
          <button class="rd-btn piccolo" [class.ghost]="fascia() !== 'primaria'" (click)="fascia.set('primaria')">4ª-5ª primaria</button>
          <button class="rd-btn piccolo" [class.ghost]="fascia() !== 'medie'" (click)="fascia.set('medie')">1ª-3ª media</button>
        </div>
        @if (core(); as c) {
          @for (d of c.dotazioni; track d.id) {
            <section class="rd-card viola">
              <div class="d-flex justify-content-between">
                <h3>{{ d.icona }} {{ d.nome }}</h3>
                <span class="rd-lucchetto">🔒 {{ d.vale_per === 'genitori' ? 'per i genitori' : d.vale_per === 'tutti' ? 'per tutti' : 'per i figli' }}</span>
              </div>
              <p>{{ fascia() === 'medie' ? d.medie : d.primaria }}</p>
              <p class="mb-1"><strong>Perché (genitori):</strong> {{ d.perche_genitori }}</p>
              <p class="mb-1"><strong>Perché (ragazzi):</strong> {{ d.perche_ragazzi }}</p>
              <p class="rd-muted mb-1">Nel controllo di salpata: {{ d.controlli.join(' · ') }}</p>
              <p class="rd-muted mb-0">
                Fonte:
                @for (n of d.fonti; track n; let ultimo = $last) {
                  <a [href]="link(c, n)" target="_blank" rel="noopener">Racc. {{ n }} · {{ nome(c, n) }}</a>{{ ultimo ? '' : ', ' }}
                }
              </p>
            </section>
          }
          <section class="rd-card">
            <h3>{{ c.oltre_raccomandazioni.titolo }}</h3>
            <p class="mb-0">{{ c.oltre_raccomandazioni.testo }}</p>
          </section>
          <h2>Le otto Raccomandazioni di Milano</h2>
          <ol>
            @for (r of c.raccomandazioni; track r.numero) {
              <li class="mb-2"><a [href]="r.link" target="_blank" rel="noopener"><strong>{{ r.nome }}</strong></a><br /><span class="rd-muted">{{ r.descrizione }}</span></li>
            }
          </ol>
        }
        <div class="rd-azioni">
          <a routerLink="/rotta/carta" class="rd-btn">Vai alla carta nautica</a>
        </div>
      </main>
    </div>
  `,
})
export class Dotazioni {
  private coreService = inject(RottaCoreService);
  readonly core = signal<RottaCore | null>(null);
  readonly fascia = signal<Fascia>('primaria');

  constructor() {
    this.coreService.carica().then(core => this.core.set(core));
  }

  link(core: RottaCore, numero: number): string {
    return core.raccomandazioni.find(r => r.numero === numero)?.link || '';
  }

  nome(core: RottaCore, numero: number): string {
    return core.raccomandazioni.find(r => r.numero === numero)?.nome || '';
  }
}
