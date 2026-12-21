import { Component, ElementRef, OnDestroy, afterNextRender, computed, inject, viewChild } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { RdTop } from '../ui';
import { Mare, NOMI_MARE, Riga, StatoFamigliaService } from '../stato';

const COLORI_MARE = ['#1f9d6a', '#e0a100', '#d6453d'];
const DURATA_MS = 7000;

/**
 * La traversata della settimana: animazione deterministica guidata dai dati
 * (non un videogioco in tempo reale). Scogli fissi, mare che cambia; alla fine
 * il premio dell'equipaggio, oppure la barca del pilota che si affianca.
 */
@Component({
  selector: 'rd-traversata',
  imports: [RouterLink, RdTop],
  template: `
    <div class="rd-shell">
      <rd-top sottotitolo="La traversata" />
      <main class="rd-page">
        @if (dati(); as d) {
          <p class="rd-kicker">Rotta {{ d.rotta.numero }} · settimana {{ d.settimana.numero }}</p>
          <h1>La traversata verso «{{ d.rotta.destinazione }}»</h1>
          <canvas #tela class="w-100 rounded-4 border" style="aspect-ratio: 16 / 8; background: #dff1ff" aria-label="Animazione della traversata"></canvas>
          <div class="rd-grid mt-3">
            @for (riga of d.rotta.righe; track riga.id) {
              <div class="rd-card m-0 d-flex justify-content-between">
                <span>{{ riga.icona }} {{ riga.regola }}</span>
                <span class="rd-mare" [class]="'rd-mare m' + (d.settimana.mare?.[riga.id] ?? 1)">{{ nomiMare[d.settimana.mare?.[riga.id] ?? 1] }}</span>
              </div>
            }
          </div>
          @if (pilota()) {
            <section class="rd-card arancio">
              <p class="mb-2">🛟 Il faro lampeggia arancione: la barca del pilota si è affiancata. La traversata non si interrompe.</p>
              <a routerLink="/rotta/pilota" [queryParams]="{ fonte: 'traversata' }" class="rd-btn arancio piccolo">Serve un pilota a bordo?</a>
            </section>
          } @else if (d.settimana.premio) {
            <section class="rd-card blu"><p class="mb-0">🎁 Premio per tutto l'equipaggio: <strong>{{ d.settimana.premio }}</strong>. Resta sulla barca per sempre.</p></section>
          }
          @if (d.settimana.consiglio?.cambio; as c) {
            <section class="rd-card blu"><p class="mb-0">✅ Avete cambiato una regola: «{{ c.da }}» → «{{ c.a }}». È una vittoria.</p></section>
          }
          <div class="rd-azioni">
            @if (d.rotta.completata) {
              <a routerLink="/rotta/carta" class="rd-btn">Rotta completata: scegliete la prossima</a>
            } @else {
              <a routerLink="/rotta/diario" class="rd-btn">Nuova settimana nel diario</a>
              <a routerLink="/rotta/stampe" class="rd-btn ghost">Stampa il diario della settimana</a>
            }
            <button class="rd-btn ghost" (click)="avvia()">Rivedi</button>
          </div>
        } @else {
          <h1>La traversata</h1>
          <p class="rd-lead">La traversata si vede dopo aver chiuso una settimana al punto nave.</p>
          <a routerLink="/rotta/diario" class="rd-btn">Vai al diario</a>
        }
      </main>
    </div>
  `,
})
export class Traversata implements OnDestroy {
  private route = inject(ActivatedRoute);
  private statoService = inject(StatoFamigliaService);
  private tela = viewChild<ElementRef<HTMLCanvasElement>>('tela');
  private frame = 0;
  readonly nomiMare = NOMI_MARE;

  readonly pilota = computed(() => (this.statoService.stato()?.pilotaABordo.length || 0) > 0);
  readonly dati = computed(() => {
    const stato = this.statoService.stato();
    const rotta = stato?.rotte[stato.rotte.length - 1];
    if (!rotta) return null;
    const numero = Number(this.route.snapshot.queryParamMap.get('settimana'));
    const chiuse = rotta.settimane.filter(s => s.chiusa);
    const settimana = chiuse.find(s => s.numero === numero) || chiuse[chiuse.length - 1];
    return settimana ? { rotta, settimana } : null;
  });

  constructor() {
    afterNextRender(() => this.avvia());
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
  }

  avvia(): void {
    cancelAnimationFrame(this.frame);
    const canvas = this.tela()?.nativeElement;
    const d = this.dati();
    if (!canvas || !d) return;
    const scala = window.devicePixelRatio || 1;
    canvas.width = canvas.clientWidth * scala;
    canvas.height = canvas.clientHeight * scala;
    const ctx = canvas.getContext('2d')!;
    ctx.setTransform(scala, 0, 0, scala, 0, 0);
    const ridotto = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const inizio = performance.now();
    const disegna = (ora: number) => {
      const t = ridotto ? 1 : Math.min(1, (ora - inizio) / DURATA_MS);
      this.disegna(ctx, canvas.clientWidth, canvas.clientHeight, t, ora, d.rotta.righe, d.settimana.mare || {});
      if (t < 1 || this.pilota()) this.frame = requestAnimationFrame(disegna);
    };
    this.frame = requestAnimationFrame(disegna);
  }

  private disegna(ctx: CanvasRenderingContext2D, w: number, h: number, t: number, ora: number, righe: Riga[], mare: Record<string, Mare>): void {
    const linea = h * 0.6;
    ctx.clearRect(0, 0, w, h);
    const cielo = ctx.createLinearGradient(0, 0, 0, linea);
    cielo.addColorStop(0, '#cfe8ff');
    cielo.addColorStop(1, '#f2f9ff');
    ctx.fillStyle = cielo;
    ctx.fillRect(0, 0, w, linea);
    ctx.fillStyle = '#7cc0e8';
    ctx.fillRect(0, linea, w, h - linea);

    // Porto di partenza e faro d'arrivo
    ctx.fillStyle = '#8a6a4a';
    ctx.fillRect(0, linea - 8, w * 0.07, 14);
    const xFaro = w * 0.93;
    ctx.fillStyle = '#fff';
    ctx.fillRect(xFaro - 8, linea - 70, 16, 70);
    ctx.fillStyle = '#d6453d';
    ctx.fillRect(xFaro - 8, linea - 52, 16, 10);
    ctx.fillRect(xFaro - 8, linea - 26, 16, 10);
    const lampeggio = this.pilota() && Math.floor(ora / 500) % 2 === 0;
    ctx.fillStyle = lampeggio ? '#e46d0f' : '#ffd84d';
    ctx.beginPath();
    ctx.arc(xFaro, linea - 78, 9, 0, Math.PI * 2);
    ctx.fill();

    // Scogli: uno per regola, con il mare della settimana intorno
    const n = Math.max(1, righe.length);
    const xs = righe.map((_, i) => w * (0.18 + (0.62 * (i + 0.5)) / n));
    righe.forEach((riga, i) => {
      const statoMare = mare[riga.id] ?? 1;
      const x = xs[i];
      const ampiezza = 2 + statoMare * 4;
      ctx.strokeStyle = COLORI_MARE[statoMare];
      ctx.lineWidth = 3;
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        for (let dx = -50; dx <= 50; dx += 4) {
          const y = linea + 14 + k * 12 + Math.sin((dx + ora / 120) / 8) * ampiezza;
          if (dx === -50) ctx.moveTo(x + dx, y);
          else ctx.lineTo(x + dx, y);
        }
        ctx.stroke();
      }
      ctx.fillStyle = '#6b6f78';
      ctx.beginPath();
      ctx.moveTo(x - 26, linea + 6);
      ctx.lineTo(x - 8, linea - 30);
      ctx.lineTo(x + 12, linea - 18);
      ctx.lineTo(x + 26, linea + 6);
      ctx.closePath();
      ctx.fill();
      ctx.font = '18px "Segoe UI Emoji", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(riga.icona, x, linea - 36);
    });

    // La barca: avanza lungo la rotta e oscilla di più nel mare agitato
    const xBarca = w * 0.06 + (xFaro - 40 - w * 0.06) * (1 - Math.pow(1 - t, 2));
    let vicino: Mare = 0;
    xs.forEach((x, i) => {
      if (Math.abs(x - xBarca) < 60) vicino = (mare[righe[i].id] ?? 1) as Mare;
    });
    const oscilla = Math.sin(ora / 160) * (1 + vicino * 3);
    this.barca(ctx, xBarca, linea + 10 + oscilla * 0.6, oscilla * 0.02, '#ffffff');

    if (this.pilota() && t > 0.7) {
      const xPilota = xBarca + 30 + (1 - Math.min(1, (t - 0.7) / 0.3)) * 120;
      this.barca(ctx, xPilota, linea + 18, 0, '#e46d0f', 0.7);
    }
  }

  private barca(ctx: CanvasRenderingContext2D, x: number, y: number, angolo: number, vela: string, s = 1): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angolo);
    ctx.scale(s, s);
    ctx.fillStyle = '#1f5fd6';
    ctx.beginPath();
    ctx.moveTo(-30, -6);
    ctx.lineTo(30, -6);
    ctx.lineTo(20, 8);
    ctx.lineTo(-20, 8);
    ctx.closePath();
    ctx.fill();
    // Striscia viola delle dotazioni: sempre sullo scafo
    ctx.fillStyle = '#6d3fd1';
    ctx.fillRect(-26, -3, 52, 4);
    ctx.fillStyle = '#5a4a3a';
    ctx.fillRect(-1.5, -52, 3, 46);
    ctx.fillStyle = vela;
    ctx.strokeStyle = '#17233a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(2, -50);
    ctx.lineTo(26, -10);
    ctx.lineTo(2, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}
