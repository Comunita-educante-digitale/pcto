import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RdTop } from '../ui';
import { AreaSegnale, DomandaRagazzi, Fascia, OpzioneRagazzi, RottaCore, RottaCoreService } from '../core';
import { Mare, NOMI_MARE } from '../stato';
import { codificaMappa } from '../codici';
import { dataUrlQr } from '../qr';

const PAROLE_PER_DIRLO = [
  'Posso parlarti di una cosa che mi è successa online? Ho bisogno che mi ascolti prima di arrabbiarti.',
  'Mi è successa una cosa che mi fa stare male e non so come dirla.',
  'Non sono nei guai, vero? Volevo mostrarti un messaggio che ho ricevuto.',
];

/**
 * Rotta dei ragazzi: le risposte sono del ragazzo e lo si dice prima.
 * Niente viene salvato; un segnale immediato apre a lui un messaggio
 * (non lo «denuncia» ai genitori). La famiglia vede la mappa solo se il ragazzo la mostra.
 */
@Component({
  selector: 'rd-ragazzi',
  imports: [RouterLink, RdTop],
  template: `
    <div class="rd-shell">
      <rd-top sottotitolo="Rotta dei ragazzi" />
      <main class="rd-page">
        @if (!fascia()) {
          <p class="rd-kicker">La tua rotta</p>
          <h1>Ciao! Questa rotta è tua</h1>
          <p class="rd-lead">
            Le tue risposte restano su questo dispositivo e non le vede nessuno. Alla fine potrai decidere tu se
            mostrare la tua mappa ai tuoi genitori.
          </p>
          <h2>Che classe fai?</h2>
          <button class="rd-scelta" (click)="inizia('primaria')">4ª o 5ª primaria</button>
          <button class="rd-scelta" (click)="inizia('medie')">1ª, 2ª o 3ª media</button>
        } @else if (domanda(); as d) {
          <div class="rd-progress"><span [style.width.%]="(indice() / domande().length) * 100"></span></div>
          <section class="rd-card">
            <p class="rd-muted mb-1">{{ indice() + 1 }} di {{ domande().length }}</p>
            <h2 class="mt-0">{{ d.testo }}</h2>
            @for (o of d.opzioni; track o.testo) {
              <button class="rd-scelta" (click)="rispondi(d, o)">{{ o.testo }}</button>
            }
          </section>
        } @else {
          @if (messaggi().length) {
            <section class="rd-card arancio">
              <span class="rd-pill arancio">Una cosa importante</span>
              @for (a of messaggi(); track a.id) {
                <p class="mt-2 mb-1">{{ a.messaggio_ragazzo }}</p>
              }
              <p class="mb-1"><a class="rd-tel" href="tel:19696">19696</a> Telefono Azzurro, gratuito.
                @if (chiamata()) { Se sei in pericolo adesso: <a class="rd-tel" href="tel:112">112</a> }
              </p>
              <details class="mt-2">
                <summary><strong>Ti aiutiamo a trovare le parole per dirlo</strong></summary>
                <ul class="mt-2">
                  @for (p of parole; track p) {
                    <li>«{{ p }}»</li>
                  }
                </ul>
              </details>
            </section>
          }

          <h1>La tua mappa</h1>
          <p class="rd-lead">Gli scogli che vedi tu. Nessun voto: è solo il mare come lo vedi adesso.</p>
          @for (s of scogli(); track s.categoria) {
            <div class="rd-card d-flex justify-content-between align-items-center">
              <span>{{ nomeScoglio(s.categoria) }}</span>
              <span class="rd-mare" [class]="'rd-mare m' + s.mare">{{ nomiMare[s.mare] }}</span>
            </div>
          } @empty {
            <div class="rd-card"><p class="mb-0">Mare calmo su tutta la rotta. ⛵</p></div>
          }

          @if (!mostrata()) {
            <div class="rd-azioni">
              <button class="rd-btn" (click)="mostrata.set(true)">Voglio mostrare la mia mappa</button>
              <a routerLink="/rotta" class="rd-btn ghost">Tengo la mappa per me</a>
            </div>
          } @else {
            <section class="rd-card blu text-center">
              <p class="mb-2">Fai inquadrare questo codice ai tuoi genitori, oppure dettagli il codice qui sotto.</p>
              <img [src]="qr()" alt="QR della mappa" width="180" height="180" />
              <p class="mt-2 mb-0" style="font-family: monospace; font-size: 1.1rem; letter-spacing: 0.05em">{{ codice() }}</p>
              <a routerLink="/rotta/confronto" [queryParams]="{ mappa: codice() }" class="rd-btn piccolo mt-3">Apri il confronto su questo dispositivo</a>
            </section>
          }
        }
      </main>
    </div>
  `,
})
export class RottaRagazzi {
  private coreService = inject(RottaCoreService);
  readonly core = signal<RottaCore | null>(null);
  readonly fascia = signal<Fascia | null>(null);
  readonly indice = signal(0);
  readonly mostrata = signal(false);
  readonly nomiMare = NOMI_MARE;
  readonly parole = PAROLE_PER_DIRLO;
  private risposte = signal<OpzioneRagazzi[]>([]);

  readonly domande = computed<DomandaRagazzi[]>(() => {
    const core = this.core();
    const fascia = this.fascia();
    return core && fascia ? core.test_ragazzi[fascia] : [];
  });
  readonly domanda = computed(() => this.domande()[this.indice()] ?? null);
  readonly segnali = computed(() => [...new Set(this.risposte().map(o => o.segnale).filter((s): s is string => !!s))]);
  readonly messaggi = computed<AreaSegnale[]>(() => {
    const core = this.core();
    const segnali = this.segnali();
    return (core?.segnali || []).filter(a => a.messaggio_ragazzo && a.segnali.some(s => segnali.includes(s)));
  });
  readonly chiamata = computed(() => this.messaggi().some(a => a.livello === 'chiamata'));
  readonly scogli = computed(() => {
    const mappa = new Map<string, Mare>();
    for (const o of this.risposte()) {
      if (!o.scoglio) continue;
      mappa.set(o.scoglio, Math.max(mappa.get(o.scoglio) ?? 0, o.mare) as Mare);
    }
    return [...mappa.entries()].map(([categoria, mare]) => ({ categoria, mare })).sort((a, b) => b.mare - a.mare);
  });
  readonly codice = computed(() => codificaMappa({
    fascia: this.fascia() || 'primaria',
    scogli: Object.fromEntries(this.scogli().map(s => [s.categoria, s.mare])),
    segnali: this.segnali(),
  }));
  readonly qr = computed(() => dataUrlQr(this.codice(), 180));

  constructor() {
    this.coreService.carica().then(core => this.core.set(core));
  }

  inizia(fascia: Fascia): void {
    this.fascia.set(fascia);
    this.indice.set(0);
    this.risposte.set([]);
  }

  rispondi(_: DomandaRagazzi, opzione: OpzioneRagazzi): void {
    if (!opzione.salta) this.risposte.update(r => [...r, opzione]);
    this.indice.update(i => i + 1);
  }

  nomeScoglio(categoria: string): string {
    const nomi: Record<string, string> = {
      'dipendenza': 'Staccarsi dallo schermo', 'cyberbullismo': 'Come ti trattano online', 'isolamento': 'Amici e uscite',
      'privacy': 'Chi ti scrive online', 'contenuti-inappropriati': 'Cose viste online', 'salute-mentale': 'Come ti senti',
      'salute-fisica': 'Sonno', 'impatto-cognitivo': 'Notizie e video',
    };
    return nomi[categoria] || categoria;
  }
}
