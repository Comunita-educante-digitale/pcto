import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RdTop } from '../ui';
import { AreaSegnale, RottaCore, RottaCoreService, descriviSegnale, valutaSegnali } from '../core';
import { StatoFamigliaService } from '../stato';
import { DataService, DomandaTest, RecapitoPubblico } from '../../services/data.service';

/**
 * «Serve un pilota»: schermata arancione, mai rossa. Dice cosa è stato notato
 * (con le parole della famiglia), con chi parlarne, cosa non è (un giudizio)
 * e cosa non succede ai dati (niente esce dal dispositivo).
 */
@Component({
  selector: 'rd-pilota',
  imports: [RouterLink, RdTop],
  template: `
    <div class="rd-shell">
      <rd-top sottotitolo="Serve un pilota" />
      <main class="rd-page">
        @if (core(); as c) {
          @if (chiamata()) {
            <section class="rd-card emergenza">
              <span class="rd-pill" style="background: var(--rd-agitato); color: #fff">Chiamata immediata</span>
              <h1 class="mt-2">Questo non è un problema di regole</h1>
              @for (a of areeChiamata(); track a.id) {
                <p>{{ a.messaggio_famiglia }}</p>
              }
              <div class="d-flex flex-wrap gap-4 mt-2">
                @for (n of c.contatti_nazionali; track n.id) {
                  <div>
                    @if (n.telefono) {
                      <a class="rd-tel" [href]="'tel:' + n.telefono">{{ n.telefono }}</a>
                    } @else {
                      <a class="rd-tel" [href]="n.link" target="_blank" rel="noopener">{{ n.nome }}</a>
                    }
                    <div class="rd-muted">{{ n.nome }} · {{ n.note }}</div>
                  </div>
                }
              </div>
            </section>
          }

          <section class="rd-card arancio">
            <span class="rd-pill arancio">🛟 Pilota a bordo</span>
            @if (!chiamata()) {
              <h1 class="mt-2">Serve un pilota</h1>
            }
            @if (!notati().length && !aree().length) {
              <p><strong>Se qualcosa vi preoccupa, non serve fare prima un test: potete parlarne subito con qualcuno.</strong></p>
            }
            <p>
              Quando l'ingresso in porto è difficile, anche il capitano più esperto prende a bordo un pilota che conosce
              quelle acque. Il capitano resta al timone e nessuno viene «salvato»: è quello che fanno tutte le navi.
            </p>
            @if (notati().length) {
              <h3>Cosa avete raccontato</h3>
              <ul>
                @for (n of notati(); track n) {
                  <li>{{ n }}</li>
                }
              </ul>
              @for (a of areePilota(); track a.id) {
                <p class="mb-2"><strong>{{ a.area }}.</strong> {{ a.messaggio_famiglia }}</p>
              }
            }
            <p class="rd-muted mb-0">
              Non è un giudizio sulla vostra famiglia e non è un punteggio. Niente esce da questo dispositivo:
              nessuno riceve segnalazioni dall'app, siete voi a decidere chi chiamare.
            </p>
          </section>

          @if (!chiamata()) {
            <section class="rd-card emergenza">
              <h3>Se c'è un pericolo immediato</h3>
              <div class="d-flex flex-wrap gap-4">
                @for (n of c.contatti_nazionali; track n.id) {
                  <div>
                    @if (n.telefono) {
                      <a class="rd-tel" [href]="'tel:' + n.telefono">{{ n.telefono }}</a>
                    } @else {
                      <a class="rd-tel" style="font-size: 1rem" [href]="n.link" target="_blank" rel="noopener">{{ n.nome }}</a>
                    }
                    <div class="rd-muted">{{ n.nome }}<br />{{ n.note }}</div>
                  </div>
                }
              </div>
            </section>
          }

          <h2>Con chi parlarne</h2>
          <div class="rd-grid">
            @for (t of c.contatti_locali_tipi; track t.id) {
              <div class="rd-card">
                <h3>{{ t.nome }}</h3>
                <p class="rd-muted mb-0">{{ t.note }}</p>
                @for (l of contattiLocali(t.id); track l.nome) {
                  <p class="mb-0 mt-2"><strong>{{ l.nome }}</strong> {{ l.telefono }} <span class="rd-muted">{{ l.note }}</span></p>
                }
              </div>
            }
          </div>

          <div class="rd-azioni">
            @if (aree().length && !giaABordo()) {
              <button class="rd-btn arancio" (click)="pilotaABordo()">Prendiamo a bordo il pilota</button>
            }
            @if (giaABordo()) {
              <span class="rd-pill arancio align-self-center">Pilota a bordo: l'app non propone nuove regole</span>
            }
            @if (puoContinuare()) {
              <button class="rd-btn ghost" (click)="continua()">Vedere comunque le regole</button>
            }
            <a routerLink="/rotta/stampe" class="rd-btn ghost">Stampa la Bussola di bordo</a>
          </div>
          @if (puoContinuare()) {
            <p class="rd-muted mt-2">
              Le regole da sole non bastano quando ci sono questi segnali: tenetele come accompagnamento, non come soluzione.
              Se il pilota debba precedere o sostituire le regole è una scelta clinica, ancora da validare.
            </p>
          }
        } @else {
          <p>Caricamento…</p>
        }
      </main>
    </div>
  `,
})
export class Pilota {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private coreService = inject(RottaCoreService);
  private dataService = inject(DataService);
  private statoService = inject(StatoFamigliaService);

  readonly core = signal<RottaCore | null>(null);
  private pubblici = signal<RecapitoPubblico[]>([]);
  private domandeTest = signal<DomandaTest[]>([]);
  private params = this.route.snapshot.queryParamMap;
  private segnali = (this.params.get('segnali') || '').split(',').filter(Boolean);
  private areeParola = (this.params.get('aree') || '').split(',').filter(Boolean);

  readonly aree = computed<AreaSegnale[]>(() => {
    const core = this.core();
    if (!core) return [];
    const esito = valutaSegnali(core, this.segnali, this.statoService.stato()?.areeCumulative || []);
    const ids = new Set([...esito.aree.map(a => a.area.id), ...this.areeParola]);
    return core.segnali.filter(a => ids.has(a.id));
  });
  readonly chiamata = computed(() => this.aree().some(a => a.livello === 'chiamata'));
  readonly areeChiamata = computed(() => this.aree().filter(a => a.livello === 'chiamata'));
  readonly areePilota = computed(() => this.aree().filter(a => a.livello === 'pilota'));
  readonly notati = computed(() => {
    const core = this.core();
    if (!core) return [];
    const testi = this.segnali.map(id => descriviSegnale(core, id, this.domandeTest()));
    if (this.areeParola.length) testi.unshift('Le parole che avete scritto nella ricerca');
    return [...new Set(testi)];
  });
  readonly giaABordo = computed(() => {
    const aBordo = this.statoService.stato()?.pilotaABordo || [];
    return this.aree().length > 0 && this.aree().every(a => aBordo.includes(a.id));
  });
  readonly puoContinuare = computed(() => !!(this.params.get('regole') || this.params.get('data')));

  constructor() {
    this.coreService.carica().then(core => this.core.set(core));
    this.dataService.getAppData().then(({data}) => {
      this.domandeTest.set(data.testQuestions);
      this.pubblici.set(data.contattiLocali ?? []);
    });
  }

  contattiLocali(tipo: string) {
    return [...this.pubblici(), ...(this.statoService.stato()?.contattiLocali || [])].filter(c => c.tipo === tipo);
  }

  pilotaABordo(): void {
    if (!this.statoService.stato()) this.statoService.crea('primaria', []);
    this.statoService.aggiorna(stato => {
      for (const area of this.aree()) if (!stato.pilotaABordo.includes(area.id)) stato.pilotaABordo.push(area.id);
    });
  }

  continua(): void {
    const regole = this.params.get('regole');
    const data = this.params.get('data');
    if (regole) {
      const queryParams: Record<string, string> = { regole, pilota: '1' };
      const categorie = this.params.get('categorie');
      if (categorie) queryParams['categorie'] = categorie;
      this.router.navigate(['/test-risultati'], { queryParams });
    } else if (data) {
      this.router.navigate(['/risultati'], { queryParams: { data } });
    }
  }
}
