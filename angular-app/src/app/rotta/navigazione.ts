import { Component, ElementRef, OnDestroy, computed, input, signal, viewChild } from '@angular/core';
import { RdBarca } from './barca';
import { statoMare } from './gioco';

export interface ScoglioSettimana {
  titolo: string;
  /** Quota della missione, da 0 a 1 (vedi `quotaMissioneCasa`). */
  quota: number;
  /** Perché la missione è, o non è, superata. */
  motivo?: string;
  /** Cosa chiedeva la missione: si rilegge quando è da rifare. */
  significato?: string;
}

const NOMI_MARE = ['calmo', 'mosso', 'agitato'];
const DURATA = 9000;

/**
 * Animazione della settimana: la barca parte dal porto, supera uno scoglio per missione
 * (mare intorno calmo, mosso o agitato) e arriva all'isola. Gli scogli agitati sono per ultimi:
 * la barca li prova, torna all'ultimo scoglio superato e getta l'ancora. Si apre in un <dialog> modale.
 */
@Component({
  selector: 'rd-navigazione',
  imports: [RdBarca],
  template: `
    <dialog #finestra class="navigazione" aria-labelledby="titolo-navigazione" (close)="ferma()" (click)="chiudiFuori($event)">
      <div class="interno">
        <header>
          <h2 id="titolo-navigazione">Settimana {{ settimana() }} · la vostra navigazione</h2>
          <button class="chiudi" (click)="finestra.close()" aria-label="Chiudi">✕</button>
        </header>
        <p class="esito" [class.rientro]="arrivati() && blocco() >= 0" role="status">
          @if (!arrivati()) { La barca è in viaggio… }
          @else if (blocco() < 0) { Siete arrivati a {{ isola() }}! }
          @else { ⚓ Ancora gettata {{ blocco() ? 'dopo lo scoglio ' + blocco() : 'vicino al porto' }}: {{ daRifare() === 1 ? 'uno scoglio da rifare' : daRifare() + ' scogli da rifare' }} }
        </p>
        <svg viewBox="0 0 640 330" role="img" [attr.aria-label]="descrizione()">
          <defs>
            <linearGradient id="nav-mare" x2="0" y2="1"><stop stop-color="#8ad6c8"/><stop offset="1" stop-color="#2a8f9c"/></linearGradient>
            <linearGradient id="nav-cielo" x2="0" y2="1"><stop stop-color="#cfeef0"/><stop offset="1" stop-color="#f4fbf7"/></linearGradient>
          </defs>
          <rect width="640" height="330" fill="url(#nav-cielo)"/>
          <circle cx="520" cy="62" r="34" fill="#ffd26a"/>
          <path d="M0 118h640v212H0Z" fill="url(#nav-mare)"/>
          <path d="M0 150q80-10 160 0t160 0 160 0 160 0M0 300q80-10 160 0t160 0 160 0 160 0" stroke="#e9fff6" stroke-width="2" opacity=".5" fill="none"/>
          <!-- Porto di partenza -->
          <path d="M0 175h46v-14h-46Z" fill="#8a5a2b"/>
          <path d="M8 161v-26M26 161v-26" stroke="#5b3a1c" stroke-width="4"/>
          <!-- Isola d'arrivo -->
          <path d="M560 236q20-58 80-62v100h-96q-8-22 16-38Z" fill="#dfb577"/>
          <path d="M586 186q10-30 6-56M592 132q-18-6-30 6M592 132q16-12 30-4M592 132q-4-18 12-26" stroke="#2f6a43" stroke-width="4" fill="none" stroke-linecap="round"/>
          <text x="632" y="318" text-anchor="end" class="isola">{{ isola() }}</text>
          <!-- Rotta -->
          <path [attr.d]="rotta" stroke="#f1ffef" stroke-dasharray="3 8" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          @for (s of scogli(); track $index; let i = $index) {
            <g [attr.transform]="'translate(' + s.x + ' ' + s.y + ')'">
              <g class="onde" [class]="'onde m' + s.mare" [class.ferme]="ridotto">
                @for (k of [0, 1, 2]; track k) {
                  <path [attr.d]="onda(k, s.mare)" fill="none" [attr.stroke]="coloriMare[s.mare]" [attr.stroke-width]="2 + s.mare" stroke-linecap="round" [attr.opacity]="1 - k * 0.22"/>
                }
                @if (s.mare === 2) {
                  <path d="M-34 4l5-6 5 6M26 2l5-6 5 6M-6 22l5-6 5 6" stroke="#ffffff" stroke-width="2" fill="none"/>
                }
              </g>
              <path d="M-26 6q4-26 16-34 8-10 20-4 14 8 18 38Z" fill="#5d636b"/>
              <path d="M-10-28q8-10 20-4 6 4 9 12-12-6-29-8Z" fill="#7e858d"/>
              <circle cx="0" cy="-44" r="16" fill="#ffffff" [attr.stroke]="coloriMare[s.mare]" stroke-width="4"/>
              <text x="0" y="-37" text-anchor="middle" class="numero">{{ i + 1 }}</text>
            </g>
          }
          <!-- Barca: scala ridotta sul percorso -->
          <g [attr.transform]="'translate(' + barca().x + ' ' + barca().y + ') rotate(' + barca().r + ') scale(' + (barca().verso * .56) + ' .56) translate(-122 -228)'">
            <g rdBarca [vela]="vela()" [regali]="regali()" [miglioramenti]="miglioramenti()"/>
          </g>
          @if (barca().ancora > 0) {
            <!-- Ancora gettata: catena dalla prua al fondale, lontano dallo scoglio -->
            <g class="ancora" [attr.transform]="'translate(' + (barca().x + 34) + ' ' + (barca().y + 4) + ')'">
              <path [attr.d]="'M0 0v' + barca().ancora * 46" stroke="#3a3f45" stroke-width="2" stroke-dasharray="4 2"/>
              <g [attr.transform]="'translate(0 ' + barca().ancora * 46 + ')'">
                <circle cx="0" cy="0" r="4" fill="none" stroke="#2b2f33" stroke-width="2.5"/>
                <path d="M0 4v18M-8 10h16M-12 14q2 10 12 10 10 0 12-10" stroke="#2b2f33" stroke-width="3" fill="none" stroke-linecap="round"/>
              </g>
            </g>
          }
        </svg>
        <ol class="legenda">
          @for (s of scogli(); track $index; let i = $index) {
            <li [class]="'m' + s.mare">
              <span class="pallino">{{ i + 1 }}</span>
              <span><strong>{{ s.titolo }}</strong> · mare {{ nomiMare[s.mare] }}
                @if (s.mare === 2) { · <em>da rifare</em> } @else { · superato }
                @if (s.mare === 2 && s.motivo) { <small>{{ s.motivo }}</small> }
                @if (s.mare === 2 && s.significato) { <small>Cosa voleva dire: {{ s.significato }}</small> }
              </span>
            </li>
          }
        </ol>
        @if (arrivati() && regalo()) {
          <p class="regalo">🎁 Nuovo a bordo: <strong>{{ regalo() }}</strong></p>
        }
        @if (arrivati() && blocco() >= 0) {
          <p class="riprova">{{ blocco() === 0 ? 'Questa volta la barca è rimasta vicino al porto' : 'La barca ha superato ' + (blocco() === 1 ? 'uno scoglio' : blocco() + ' scogli') + ' e ha gettato l’ancora' }}: {{ daRifare() === 1 ? 'resta da rifare solo lo scoglio con il mare agitato' : 'restano da rifare solo gli scogli con il mare agitato' }}. Non è una sconfitta: la prossima settimana potete riprovarci, magari in una versione più semplice, con gli adulti che danno l’esempio.</p>
        }
        <details><summary>Come si legge la navigazione</summary><p class="nota">Il mare intorno a ogni scoglio dipende dai giorni segnati dai ragazzi: se uno solo resta indietro, il mare è agitato per tutti. Le missioni una tantum contano se sono state fatte. Gli scogli con mare agitato sono messi per ultimi: la barca prova a passarli e, se non ce la fa, torna all’ultimo scoglio superato e getta l’ancora. Non è un voto: è la rotta di questa settimana.</p></details>
        <div class="azioni">
          @if (arrivati()) { <button class="riavvia" (click)="avvia()">↻ Rivedi la navigazione</button> }
          @else { <button class="riavvia" (click)="salta()">Salta l’animazione</button> }
          <button class="fine" (click)="finestra.close()">Chiudi</button>
        </div>
      </div>
    </dialog>
  `,
  styles: `
    dialog.navigazione { width: min(760px, 96vw); max-height: 94vh; padding: 0; border: 0; border-radius: 22px; color: #103e49; background: #fbf8ef; }
    dialog::backdrop { background: rgba(16, 62, 73, .55); }
    .interno { padding: 16px 18px 18px; }
    header { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    h2 { margin: 0; font: 700 clamp(18px, 3.5vw, 24px) 'Playfair Display', Georgia, serif; }
    .chiudi { border: 0; background: #e5f5ef; border-radius: 50%; width: 44px; height: 44px; font-size: 18px; cursor: pointer; flex: none; }
    svg { display: block; width: 100%; height: auto; margin: 12px 0; border-radius: 16px; }
    .isola { font: 700 24px 'DM Sans', sans-serif; fill: #103e49; }
    .numero { font: 700 21px 'DM Sans', sans-serif; fill: #103e49; }
    .esito { margin: 10px 0 0; padding: 10px 14px; border-radius: 14px; background: #e5f5ef; font: 700 17px/1.35 'DM Sans', sans-serif; text-align: center; }
    .esito.rientro { background: #fde9e2; color: #a03c22; }
    summary { padding: 11px 0; font: 650 15px 'DM Sans', sans-serif; color: #086961; cursor: pointer; }
    .riprova { background: #fde9e2; border-radius: 14px; padding: 10px 14px; margin: 12px 0 0; font-size: 15px; }
    .legenda em { color: #b4472c; font-style: normal; font-weight: 700; }
    .onde { animation: onda 2.4s ease-in-out infinite alternate; }
    .onde.m1 { animation-duration: 1.5s; }
    .onde.m2 { animation-duration: .8s; }
    .onde.ferme { animation: none; }
    @keyframes onda { from { transform: translateX(-4px); } to { transform: translateX(4px); } }
    .legenda { list-style: none; padding: 0; margin: 0; display: grid; gap: 6px; }
    .legenda li { display: flex; gap: 10px; align-items: center; font-size: 15px; }
    .legenda small { display: block; font-size: 13px; color: #385960; }
    .pallino { width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; font-weight: 700; color: white; flex: none; }
    .m0 .pallino { background: #2a9d8f; }
    .m1 .pallino { background: #d99a1e; }
    .m2 .pallino { background: #d8573c; }
    .regalo { background: #f8edca; border-radius: 14px; padding: 10px 14px; margin: 12px 0 0; }
    .nota { font-size: 13px; color: #385960; margin: 10px 0 0; }
    .azioni { display: flex; gap: 10px; justify-content: flex-end; margin-top: 12px; flex-wrap: wrap; }
    .azioni button { border-radius: 24px; padding: 12px 18px; font: 700 15px 'DM Sans', sans-serif; cursor: pointer; border: 1px solid #086961; }
    .riavvia { background: #fffefa; color: #086961; }
    .fine { background: #086961; color: white; }
    @media (prefers-reduced-motion: reduce) { .onde { animation: none; } }
  `,
})
export class RdNavigazione implements OnDestroy {
  readonly missioni = input<ScoglioSettimana[]>([]);
  readonly vela = input('#e95a36');
  readonly regali = input(0);
  readonly regalo = input('');
  readonly isola = input('');
  readonly settimana = input(1);
  /** Pezzi aggiunti alla barca, vedi `miglioramentiBarca`. */
  readonly miglioramenti = input(0);

  private readonly finestra = viewChild.required<ElementRef<HTMLDialogElement>>('finestra');
  private readonly t = signal(1);
  private frame = 0;
  readonly ridotto = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  readonly nomiMare = NOMI_MARE;
  readonly coloriMare = ['#e9fffa', '#ffd36b', '#ff7a59'];
  readonly rotta = 'M50 210 C 150 170, 220 250, 320 210 S 480 170, 560 220';

  readonly scogli = computed(() => {
    // Prima gli scogli superabili, per ultimi quelli con mare agitato (ordine stabile).
    const conMare = this.missioni().map(s => ({ ...s, mare: statoMare(s.quota) }));
    const m = [...conMare.filter(s => s.mare < 2), ...conMare.filter(s => s.mare === 2)];
    return m.map((s, i) => {
      const x = m.length === 1 ? 320 : 130 + (i * 390) / (m.length - 1);
      return { ...s, x, y: this.yRotta(x) + (i % 2 ? 46 : -42), mare: statoMare(s.quota) };
    });
  });
  /** Primo scoglio con mare agitato (= scogli superati): lì la barca non passa (-1 se nessuno). */
  readonly blocco = computed(() => this.scogli().findIndex(s => s.mare === 2));
  readonly daRifare = computed(() => this.scogli().filter(s => s.mare === 2).length);
  readonly arrivati = computed(() => this.t() >= 1);
  readonly descrizione = computed(() =>
    'Navigazione della settimana: ' + this.scogli().map((s, i) => `scoglio ${i + 1}, ${s.titolo}, mare ${NOMI_MARE[s.mare]}`).join('; ') + '. '
    + (this.blocco() < 0 ? `La barca arriva a ${this.isola()}.`
      : `Allo scoglio ${this.blocco() + 1} il mare è troppo agitato: la barca torna ${this.blocco() ? 'allo scoglio ' + this.blocco() : 'vicino al porto'} e getta l'ancora.`));

  readonly barca = computed(() => {
    const t = this.t();
    const b = this.blocco();
    let x: number;
    let verso = 1;
    let urto = 0;
    let ancora = 0;
    if (b < 0) {
      x = 50 + t * 500;
    } else {
      // Supera gli scogli calmi o mossi, prova quello agitato, viene respinta,
      // torna all'ultimo scoglio superato (o vicino al porto) e getta l'ancora.
      const s = this.scogli();
      const fermo = s[b].x - 30;
      const sosta = b > 0 ? s[b - 1].x + 2 : 96;
      if (t < 0.5) x = 50 + (t / 0.5) * (fermo - 50);
      else if (t < 0.66) {
        const k = (t - 0.5) / 0.16;
        x = fermo - Math.sin(k * Math.PI * 3) * 10 * (1 - k);
        urto = 1 - k;
        if (k > 0.6) verso = -1;
      } else if (t < 0.84) {
        x = fermo - ((t - 0.66) / 0.18) * (fermo - sosta);
        verso = -1;
      } else {
        // Ferma: si gira verso la rotta e cala l'ancora.
        x = sosta;
        ancora = Math.min(1, (t - 0.86) / 0.12);
        verso = t < 0.86 ? -1 : 1;
      }
    }
    // La barca oscilla di più vicino agli scogli con mare mosso o agitato; all'ancora si calma.
    const agitazione = ancora > 0 ? 1.5
      : this.scogli().reduce((a, s) => a + Math.exp(-(((x - s.x) / 55) ** 2)) * [1, 5, 11][s.mare], 0) + urto * 14;
    const onda = Math.sin(t * 60);
    return { x, y: this.yRotta(x) + onda * agitazione * 0.25, r: onda * Math.min(18, agitazione), verso, ancora: Math.max(0, ancora) };
  });

  /** Ordinata del percorso tratteggiato (curva morbida che passa tra gli scogli). */
  private yRotta(x: number): number {
    return 210 + Math.sin((x - 50) / 85) * 18;
  }

  onda(k: number, mare: number): string {
    const a = [2, 5, 9][mare];
    const r = 34 + k * 12;
    const y = 8 + k * 7;
    return `M${-r} ${y} q${r / 4} ${-a} ${r / 2} 0 t${r / 2} 0 t${r / 2} 0 t${r / 2} 0`;
  }

  apri(): void {
    const d = this.finestra().nativeElement;
    if (!d.open) d.showModal();
    this.avvia();
  }

  avvia(): void {
    cancelAnimationFrame(this.frame);
    if (this.ridotto) {
      this.t.set(1);
      return;
    }
    const inizio = performance.now();
    const passo = (ora: number) => {
      const t = Math.min(1, (ora - inizio) / DURATA);
      this.t.set(t);
      if (t < 1) this.frame = requestAnimationFrame(passo);
    };
    this.t.set(0);
    this.frame = requestAnimationFrame(passo);
  }

  /** Mostra subito dove è arrivata la barca. */
  salta(): void {
    cancelAnimationFrame(this.frame);
    this.t.set(1);
  }

  ferma(): void {
    cancelAnimationFrame(this.frame);
  }

  chiudiFuori(e: MouseEvent): void {
    if (e.target === this.finestra().nativeElement) this.finestra().nativeElement.close();
  }

  ngOnDestroy(): void {
    this.ferma();
  }
}
