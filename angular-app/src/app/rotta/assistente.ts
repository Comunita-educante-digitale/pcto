import { Component, ElementRef, OnDestroy, afterEveryRender, computed, inject, input, model, output, signal } from '@angular/core';
import { AzioneAssistente, Indicazione } from './consigliere';
import { Animale, RdMascotte, mascotte } from './mascotte';

/**
 * L'assistente: un animale pirata con un fumetto fisso in basso. Dice una cosa alla volta e mette
 * in evidenza il punto della pagina da toccare. Non prende mai il fuoco e non copre la pagina.
 */
@Component({
  selector: 'rd-assistente',
  imports: [RdMascotte],
  template: `
    <section aria-label="Assistente">
      @if (!animale() || cambia()) {
        <div class="fumetto scelta">
          <p>Chi vi accompagna?</p>
          <div class="animali">
            @for (m of mascotte; track m.id) {
              <button [attr.aria-label]="m.nome + ', ' + m.specie" [attr.aria-pressed]="animale() === m.id" (click)="scegli(m.id)">
                <rd-mascotte [chi]="m.id"/>{{ m.nome }}
              </button>
            }
          </div>
        </div>
      } @else if (dice(); as d) {
        <button class="animale" (click)="cambia.set(true)" [attr.aria-label]="nome() + '. Cambia personaggio'"><rd-mascotte [chi]="animale()!"/></button>
        <div class="fumetto">
          <button class="chiudi" (click)="spegni.emit()" aria-label="Spegni l’assistente">✕</button>
          <p aria-live="polite">{{ d.testo }}</p>
          @if (d.azioni?.length) {
            <div class="azioni">
              @for (a of d.azioni; track a.fai) { <button [class.seconda]="!$first" (click)="azione.emit(a.fai)">{{ a.testo }}</button> }
            </div>
          }
        </div>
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
    .animali { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 8px; }
    .animali button { display: grid; justify-items: center; gap: 2px; padding: 8px 4px; border-radius: 14px; border: 1px solid #a3c9bf; background: #fbf8ef; font-weight: 650; font-size: 14px; }
    .animali button[aria-pressed=true] { background: #e5f5ef; border-color: #086961; }
    .animali rd-mascotte { width: 58px; max-width: 100%; }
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
  private indicato?: Element;
  private ultimo?: Indicazione;
  private attesa = 0;

  constructor() {
    // A ogni aggiornamento della pagina: l'elemento da indicare può essere stato ridisegnato.
    afterEveryRender(() => this.indica());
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
    if (d === this.ultimo) return;
    this.ultimo = d ?? undefined;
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
    clearTimeout(this.attesa);
    this.indicato?.classList.remove('indicato');
  }
}
