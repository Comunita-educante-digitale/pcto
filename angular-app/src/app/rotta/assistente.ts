import { Component, ElementRef, OnDestroy, afterEveryRender, computed, inject, input, model, output, signal } from '@angular/core';
import { AzioneAssistente, Indicazione, daLeggere, fileVoce } from './consigliere';
import { Animale, RdMascotte, mascotte } from './mascotte';

/**
 * L'assistente: un animale pirata con un fumetto fisso in basso. Dice una cosa alla volta e mette
 * in evidenza il punto della pagina da toccare. Non prende mai il fuoco e non copre la pagina.
 */
@Component({
  selector: 'rd-assistente',
  imports: [RdMascotte],
  host: { '(window:pagehide)': 'taci()' },
  template: `
    <section aria-label="Assistente">
      @if (dice(); as d) {
      @if (!animale() || cambia()) {
        <div class="fumetto scelta">
          <p>{{ animale() ? 'Chi vi accompagna?' : 'Vi guido io, un passo alla volta. Chi volete con voi?' }}</p>
          <div class="animali">
            @for (m of mascotte; track m.id) {
              <button [attr.aria-label]="m.nome + ', ' + m.specie" [attr.aria-pressed]="animale() === m.id" (click)="scegli(m.id)">
                <rd-mascotte [chi]="m.id"/>{{ m.nome }}
              </button>
            }
          </div>
          <button class="rinuncia" (click)="animale() ? cambia.set(false) : spegni.emit()">{{ animale() ? 'Annulla' : 'No grazie, facciamo da soli' }}</button>
        </div>
      } @else {
        <button class="animale" (click)="cambia.set(true)" [attr.aria-label]="nome() + '. Cambia personaggio'"><rd-mascotte [chi]="animale()!"/></button>
        <div class="fumetto">
          <button class="chiudi" (click)="spegni.emit()" aria-label="Spegni l’assistente">✕</button>
          <p aria-live="polite">{{ d.testo }}</p>
          @if (d.azioni?.length || brano()) {
            <div class="azioni">
              @for (a of d.azioni; track a.fai) { <button [class.seconda]="!$first" (click)="azione.emit(a.fai)">{{ a.testo }}</button> }
              @if (brano()) {
                <button class="ascolta" (click)="ascolta()" [attr.aria-label]="parla() ? 'Ferma la voce' : 'Ascolta la frase'">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    @if (parla()) { <path d="M7 7h10v10H7Z" fill="currentColor"/> }
                    @else { <path d="M4 10v4h4l5 4V6l-5 4Z" fill="currentColor"/><path d="M16.5 9q2 3 0 6M19 6.5q4 5.5 0 11"/> }
                  </svg>
                  @if ((d.azioni?.length ?? 0) < 2) { {{ parla() ? 'Ferma' : 'Ascolta' }} }
                </button>
              }
            </div>
          }
        </div>
      }
      }
    </section>
  `,
  styles: `
    :host { position: fixed; z-index: 40; left: 0; right: 0; bottom: 0; pointer-events: none; color: #103e49; font: 16px/1.4 'DM Sans', 'Segoe UI', sans-serif; }
    section { display: flex; align-items: flex-end; gap: 4px; width: min(560px, 100%); margin: 0 auto; padding: 0 10px max(10px, env(safe-area-inset-bottom)); box-sizing: border-box; }
    button { pointer-events: auto; border: 0; font: inherit; color: inherit; cursor: pointer; }
    button:focus-visible { outline: 3px solid #9c5200; outline-offset: 2px; }
    .animale { flex: none; width: 88px; padding: 0; background: none; border-radius: 20px; filter: drop-shadow(0 3px 5px #103e4940); }
    .fumetto { pointer-events: auto; position: relative; flex: 1; min-width: 0; padding: 13px 14px; background: #fff; border: 2px solid #103e49; border-radius: 20px; box-shadow: 0 8px 26px #103e4938; }
    .animale + .fumetto { margin-bottom: 14px; }
    .animale + .fumetto::before { content: ''; position: absolute; left: -9px; bottom: 26px; width: 14px; height: 14px; background: #fff; border: solid #103e49; border-width: 0 0 2px 2px; transform: rotate(45deg); }
    p { margin: 0; font-weight: 600; }
    .animale + .fumetto p { padding-right: 34px; }
    .chiudi { position: absolute; top: 2px; right: 2px; width: 44px; height: 44px; background: none; font-size: 15px; color: #4c6267; }
    .azioni { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
    .azioni button { min-height: 44px; padding: 9px 18px; border-radius: 24px; background: #086961; color: #fff; font-weight: 700; font-size: 15px; }
    .azioni .seconda { background: #fff; color: #086961; box-shadow: inset 0 0 0 1px #086961; }
    .azioni .ascolta { display: inline-flex; align-items: center; gap: 6px; padding: 9px 14px; background: #e5f5ef; color: #086961; }
    .rinuncia { width: 100%; min-height: 44px; margin-top: 4px; background: none; color: #086961; font-weight: 650; text-decoration: underline; text-underline-offset: 4px; }
    .animali { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; margin-top: 8px; }
    .animali button { display: grid; justify-items: center; gap: 2px; padding: 8px 4px; border-radius: 14px; border: 1px solid #a3c9bf; background: #fbf8ef; font-weight: 650; font-size: 14px; }
    .animali button[aria-pressed=true] { background: #e5f5ef; border-color: #086961; }
    .animali rd-mascotte { width: min(58px, 100%); }
    @media (min-width: 961px) { section { width: 460px; margin: 0 24px 8px auto; } .animale { width: 112px; } }
    @media (max-width: 400px) { .animale { width: 68px; } .fumetto { padding: 11px 12px; } :host { font-size: 15px; } }
    @media (prefers-reduced-motion: no-preference) {
      .animale rd-mascotte { animation: dondola 3.4s ease-in-out infinite alternate; transform-origin: 50% 100%; }
      @keyframes dondola { from { transform: rotate(-2.5deg); } to { transform: rotate(2.5deg) translateY(-3px); } }
    }
  `,
})
export class RdAssistente implements OnDestroy {
  readonly dice = input<Indicazione | null>(null);
  readonly animale = model<Animale>();
  readonly azione = output<AzioneAssistente>();
  readonly spegni = output<void>();
  readonly mascotte = mascotte;
  readonly cambia = signal(false);
  readonly nome = computed(() => mascotte.find(m => m.id === this.animale())?.nome ?? '');

  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly parla = signal(false);
  /** Audio della frase attuale; vuoto se non c'è niente da ascoltare o se il file manca. */
  readonly brano = computed(() => {
    const d = this.dice();
    const animale = this.animale();
    const testo = d ? daLeggere(d) : '';
    const file = testo && animale ? fileVoce(animale,testo) : '';
    return file === this.mancante() ? '' : file;
  });
  private readonly mancante = signal('-');
  private audio?: HTMLAudioElement;
  private indicato?: Element;
  private ultimo?: Indicazione;
  private attesa = 0;

  constructor() {
    // A ogni aggiornamento della pagina: l'elemento da indicare può essere stato ridisegnato.
    afterEveryRender(() => this.indica());
  }

  /** Le frasi sono registrate una volta sola (`scripts/voci`): stesso suono ovunque, nessun servizio esterno. */
  ascolta(): void {
    const brano = this.brano();
    if (this.parla() || !brano) {
      this.taci();
      return;
    }
    const audio = this.audio ??= new Audio();
    audio.onended = () => this.parla.set(false);
    audio.onerror = () => {
      this.parla.set(false);
      this.mancante.set(brano);
    };
    audio.src = new URL(brano,document.baseURI).href;
    this.parla.set(true);
    audio.play().catch(() => this.parla.set(false));
  }

  taci(): void {
    this.audio?.pause();
    if (this.parla()) this.parla.set(false);
  }

  scegli(chi: Animale): void {
    this.animale.set(chi);
    this.cambia.set(false);
  }

  private indica(): void {
    const d = this.animale() && !this.cambia() ? this.dice() : null;
    const bersaglio = d?.bersaglio ? document.querySelector('app-home ' + d.bersaglio) ?? undefined : undefined;
    if (bersaglio !== this.indicato) {
      this.indicato?.classList.remove('indicato');
      bersaglio?.classList.add('indicato');
      this.indicato = bersaglio;
    } else bersaglio?.classList.add('indicato');
    if ((d ?? undefined) === this.ultimo) return;
    this.ultimo = d ?? undefined;
    this.taci();
    clearTimeout(this.attesa);
    // Prima si vede la schermata nuova, poi ci si sposta sul punto da toccare.
    if (bersaglio) this.attesa = window.setTimeout(() => this.avvicina(bersaglio), 450);
  }

  /** Scorre solo se il punto da toccare non si vede, tenendo conto del fumetto. */
  private avvicina(bersaglio: Element): void {
    if (!bersaglio.isConnected) return;
    const r = bersaglio.getBoundingClientRect();
    const fondo = this.elemento.nativeElement.getBoundingClientRect().top - 16;
    const visibile = r.top >= 0 && (r.bottom <= fondo || r.top < fondo * .35);
    if (visibile) return;
    const spazio = Math.max(70, (fondo - r.height) / 2);
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: r.top + scrollY - spazio, behavior: calmo ? 'instant' : 'smooth' });
  }

  ngOnDestroy(): void {
    this.taci();
    clearTimeout(this.attesa);
    this.indicato?.classList.remove('indicato');
  }
}
