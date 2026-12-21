import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RdTop } from '../ui';
import { Mare, NOMI_MARE, StatoFamigliaService } from '../stato';
import { MappaRagazzi, decodificaMappa } from '../codici';

const AREE: { id: string; genitori: string; ragazzi: string }[] = [
  { id: 'dipendenza', genitori: 'Staccarsi dagli schermi', ragazzi: 'Staccarsi dallo schermo' },
  { id: 'salute-fisica', genitori: 'Sonno', ragazzi: 'Sonno' },
  { id: 'isolamento', genitori: 'Amici e uscite', ragazzi: 'Amici e uscite' },
  { id: 'contenuti-inappropriati', genitori: 'Contenuti visti online', ragazzi: 'Cose viste online' },
  { id: 'privacy', genitori: 'Contatti online', ragazzi: 'Chi ti scrive online' },
  { id: 'cyberbullismo', genitori: 'Come lo trattano online', ragazzi: 'Come ti trattano online' },
  { id: 'salute-mentale', genitori: 'Umore', ragazzi: 'Come ti senti' },
  { id: 'impatto-cognitivo', genitori: 'Notizie e fonti', ragazzi: 'Notizie e video' },
];

@Component({
  selector: 'rd-confronto',
  imports: [RouterLink, FormsModule, RdTop],
  template: `
    <div class="rd-shell">
      <rd-top sottotitolo="Confronto delle due mappe" />
      <main class="rd-page">
        <h1>Le due mappe</h1>
        <p class="rd-lead">Il confronto vale più delle risposte: guardate dove la vedete in modo diverso e partite da lì.</p>

        <section class="rd-card">
          <h3>1. La mappa dei genitori</h3>
          <p class="rd-muted">Come vedete il mare, oggi, in ognuna di queste acque?</p>
          @for (a of aree; track a.id) {
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 py-1 border-bottom">
              <span>{{ a.genitori }}</span>
              <span class="d-flex gap-1">
                @for (m of [0, 1, 2]; track m) {
                  <button class="rd-btn piccolo" [class.ghost]="mappaGenitori()[a.id] !== m" (click)="segna(a.id, $any(m))">{{ nomiMare[m] }}</button>
                }
              </span>
            </div>
          }
        </section>

        <section class="rd-card">
          <h3>2. La mappa dei ragazzi</h3>
          <p class="rd-muted">Il codice che vostro figlio ha scelto di mostrarvi (per esempio RM1-M-DP2SF1-0).</p>
          <div class="d-flex gap-2">
            <input class="rd-input" [(ngModel)]="codice" placeholder="RM1-…" />
            <button class="rd-btn" (click)="leggi()">Leggi</button>
          </div>
          @if (errore()) { <p class="text-danger mt-2 mb-0">Codice non riconosciuto.</p> }
        </section>

        @if (ragazzi(); as r) {
          @if (r.segnali.length) {
            <section class="rd-card arancio">
              <span class="rd-pill arancio">Vostro figlio vi ha mostrato qualcosa di importante</span>
              <p class="mt-2">Nella sua rotta ha indicato qualcosa per cui serve un aiuto in più. Ringraziatelo per averlo condiviso: è il passo più difficile.</p>
              <a class="rd-btn arancio piccolo" routerLink="/rotta/pilota" [queryParams]="{ fonte: 'ragazzi', segnali: r.segnali.join(',') }">Con chi parlarne</a>
            </section>
          }
          <h2>Dove la pensate uguale, dove no</h2>
          @for (riga of confronto(); track riga.id) {
            <div class="rd-card d-flex flex-wrap justify-content-between gap-2" [class.blu]="riga.diversa">
              <strong>{{ riga.nome }}</strong>
              <span>
                Genitori: <span class="rd-mare" [class]="'rd-mare m' + riga.genitori">{{ nomiMare[riga.genitori] }}</span>
                · Ragazzi: <span class="rd-mare" [class]="'rd-mare m' + riga.ragazzi">{{ nomiMare[riga.ragazzi] }}</span>
              </span>
            </div>
          }
          @if (primaDifferenza(); as d) {
            <section class="rd-card blu">
              <h3>Da dove partire</h3>
              <p class="mb-0">«{{ d.nome }}»: lo vedete in modo diverso. Chiedete a vostro figlio di raccontare come la vede lui, prima di dire la vostra. Una sola domanda a testa.</p>
            </section>
          }
          <div class="rd-azioni">
            <a routerLink="/rotta/carta" class="rd-btn">Scegliete insieme la rotta</a>
          </div>
        }
      </main>
    </div>
  `,
})
export class Confronto {
  private route = inject(ActivatedRoute);
  private statoService = inject(StatoFamigliaService);
  readonly aree = AREE;
  readonly nomiMare = NOMI_MARE;
  codice = this.route.snapshot.queryParamMap.get('mappa') || '';
  readonly ragazzi = signal<MappaRagazzi | null>(null);
  readonly errore = signal(false);
  readonly mappaGenitori = signal<Record<string, Mare>>(this.statoService.stato()?.mappaGenitori || {});

  readonly confronto = computed(() => {
    const r = this.ragazzi();
    if (!r) return [];
    return AREE.map(a => {
      const genitori = this.mappaGenitori()[a.id] ?? 0;
      const ragazzi = r.scogli[a.id] ?? 0;
      return { id: a.id, nome: a.genitori, genitori, ragazzi, diversa: genitori !== ragazzi, distanza: Math.abs(genitori - ragazzi) };
    });
  });
  readonly primaDifferenza = computed(() => [...this.confronto()].filter(r => r.diversa).sort((a, b) => b.distanza - a.distanza)[0] ?? null);

  constructor() {
    if (this.codice) this.leggi();
  }

  segna(area: string, mare: Mare): void {
    this.mappaGenitori.update(m => ({ ...m, [area]: mare }));
    if (this.statoService.stato()) this.statoService.aggiorna(s => (s.mappaGenitori = this.mappaGenitori()));
  }

  leggi(): void {
    const mappa = decodificaMappa(this.codice);
    this.ragazzi.set(mappa);
    this.errore.set(!mappa);
  }
}
