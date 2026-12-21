import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RdTop } from '../ui';
import { GIORNI, Riga, Settimana, StatoFamigliaService, membriDellaRiga } from '../stato';
import { layoutDiario } from '../diario-layout';
import { codificaDiario, decodificaDiario } from '../codici';
import { ErroreLettura, LetturaDiario, chiaveCerchio, leggiFotoDiario } from '../omr';

@Component({
  selector: 'rd-diario',
  imports: [RouterLink, RdTop],
  template: `
    <div class="rd-shell">
      <rd-top sottotitolo="Diario di bordo" />
      <main class="rd-page">
        @if (!rotta()) {
          <h1>Diario di bordo</h1>
          <p class="rd-lead">Per segnare il diario serve prima una carta nautica: equipaggio, 3-4 regole e una destinazione.</p>
          <a routerLink="/rotta/carta" class="rd-btn">Crea la carta nautica</a>
        } @else {
          @let r = rotta()!;
          @let s = settimana()!;
          <p class="rd-kicker">Rotta {{ r.numero }} · settimana {{ s.numero }} di 4</p>
          <h1>Verso «{{ r.destinazione }}»</h1>
          <p class="rd-lead">Ognuno segna la propria riga: un cerchio pieno per ogni giorno in cui la regola ha retto. Niente percentuali, niente voti.</p>

          @if (lettura(); as l) {
            <section class="rd-card blu">
              <h3>Ho letto così</h3>
              <p class="mb-1">Controllate i cerchi qui sotto e correggete con un tocco quelli sbagliati, poi confermate.</p>
              <p class="rd-muted mb-0">
                @if (l.qr) { QR: {{ qrCorrisponde() ? 'questo diario ✓' : 'di un altro diario o di un’altra settimana ⚠️' }}. } @else { QR non letto. }
                @if (l.incerti) { {{ l.incerti }} cerchi incerti: guardateli bene. }
              </p>
              <div class="rd-azioni">
                <button class="rd-btn piccolo" (click)="confermaLettura()">Conferma la lettura</button>
                <button class="rd-btn ghost piccolo" (click)="lettura.set(null)">Annulla</button>
              </div>
            </section>
          }
          @if (erroreFoto()) {
            <section class="rd-card arancio"><p class="mb-0">{{ erroreFoto() }} Potete sempre segnare il diario a mano qui sotto.</p></section>
          }

          @for (riga of r.righe; track riga.id) {
            <section class="rd-card" [class.viola]="riga.id.startsWith('dot-')">
              <h3>{{ riga.icona }} {{ riga.regola }}
                @if (riga.id.startsWith('dot-')) { <span class="rd-pill viola ms-1">🔒 dotazione</span> }
              </h3>
              <div class="table-responsive">
                <table class="table table-sm align-middle mb-0" style="background: transparent">
                  <thead><tr><th></th>@for (g of giorni; track $index) { <th class="text-center">{{ g }}</th> }</tr></thead>
                  <tbody>
                    @for (m of membri(riga); track m) {
                      <tr>
                        <td class="text-nowrap">{{ equipaggio()[m]?.nome }}</td>
                        @for (g of giorni; track $index; let giorno = $index) {
                          <td class="text-center">
                            <button class="cerchio" [class.pieno]="pieno(riga.id, m, giorno)" [class.letto]="lettura() && cambiato(riga.id, m, giorno)"
                              [attr.aria-label]="equipaggio()[m].nome + ' giorno ' + (giorno + 1)" (click)="alterna(riga.id, m, giorno)"></button>
                          </td>
                        }
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </section>
          }

          <section class="rd-card viola">
            <h3>Controllo di salpata <span class="rd-muted">(una volta a settimana)</span></h3>
            @for (c of controlli(); track c) {
              <label class="d-flex gap-2 align-items-center py-1">
                <input type="checkbox" [checked]="salpata()[c]" (change)="alternaSalpata(c)" />
                <span>{{ c }}</span>
                @if (!salpata()[c]) { <span class="rd-pill arancio">!</span> }
              </label>
            }
            <p class="rd-muted mb-0 mt-1">Un punto esclamativo è una conversazione per il consiglio di bordo, mai una penalità.</p>
          </section>

          <div class="rd-azioni">
            <label class="rd-btn ghost mb-0">
              📷 Leggi dalla foto del diario
              <input type="file" accept="image/*" capture="environment" hidden (change)="foto($event)" />
            </label>
            <a routerLink="/rotta/punto-nave" class="rd-btn">Punto nave e consiglio di bordo</a>
            <a routerLink="/rotta/stampe" class="rd-btn ghost">Stampa il diario</a>
          </div>
          @if (leggendo()) { <p class="rd-muted mt-2">Sto leggendo la foto…</p> }
          <p class="rd-muted mt-3">Codice di questo diario: <code>{{ codice() }}</code>. La foto non viene salvata né inviata.</p>
        }
      </main>
    </div>
  `,
  styles: `
    .cerchio { width: 1.7rem; height: 1.7rem; border-radius: 50%; border: 2px solid var(--rd-inchiostro); background: #fff; padding: 0; }
    .cerchio.pieno { background: var(--rd-blu); border-color: var(--rd-blu); }
    .cerchio.letto { box-shadow: 0 0 0 3px #ffd27a; }
  `,
})
export class Diario {
  private statoService = inject(StatoFamigliaService);
  readonly giorni = GIORNI;
  readonly rotta = computed(() => {
    const stato = this.statoService.stato();
    const rotta = stato?.rotte[stato.rotte.length - 1];
    return rotta && !rotta.completata ? rotta : null;
  });
  readonly settimana = computed<Settimana | null>(() => {
    const r = this.rotta();
    return r ? r.settimane.find(s => !s.chiusa) || r.settimane[r.settimane.length - 1] : null;
  });
  readonly equipaggio = computed(() => this.statoService.stato()?.equipaggio || []);
  readonly controlli = computed(() => Object.keys(this.settimana()?.salpata || {}));
  readonly salpata = computed(() => this.settimana()?.salpata || {});
  readonly codice = computed(() => {
    const stato = this.statoService.stato();
    const r = this.rotta();
    const s = this.settimana();
    if (!stato || !r || !s) return '';
    const precedente = r.settimane.find(x => x.numero === s.numero - 1);
    return codificaDiario({
      famiglia: stato.id, rotta: r.numero, settimana: s.numero, righe: r.righe.length, membri: stato.equipaggio.length,
      marePrecedente: r.righe.map(riga => precedente?.mare?.[riga.id] ?? 1),
    });
  });

  readonly lettura = signal<LetturaDiario | null>(null);
  readonly leggendo = signal(false);
  readonly erroreFoto = signal('');
  readonly qrCorrisponde = computed(() => {
    const qr = this.lettura()?.qr;
    const letto = qr ? decodificaDiario(qr) : null;
    const atteso = decodificaDiario(this.codice());
    return !!letto && !!atteso && letto.famiglia === atteso.famiglia && letto.rotta === atteso.rotta && letto.settimana === atteso.settimana;
  });

  membri(riga: Riga): number[] {
    return membriDellaRiga(riga, this.equipaggio());
  }

  pieno(rigaId: string, membro: number, giorno: number): boolean {
    const l = this.lettura();
    if (l) return l.pieni.has(chiaveCerchio(rigaId, membro, giorno));
    return !!this.settimana()?.segni[rigaId]?.[membro]?.[giorno];
  }

  cambiato(rigaId: string, membro: number, giorno: number): boolean {
    const salvato = !!this.settimana()?.segni[rigaId]?.[membro]?.[giorno];
    return salvato !== !!this.lettura()?.pieni.has(chiaveCerchio(rigaId, membro, giorno));
  }

  alterna(rigaId: string, membro: number, giorno: number): void {
    const l = this.lettura();
    if (l) {
      const chiave = chiaveCerchio(rigaId, membro, giorno);
      const pieni = new Set(l.pieni);
      if (pieni.has(chiave)) pieni.delete(chiave);
      else pieni.add(chiave);
      this.lettura.set({ ...l, pieni });
      return;
    }
    this.modificaSettimana(s => {
      const griglia = (s.segni[rigaId] ||= []);
      const giorni = (griglia[membro] ||= Array(7).fill(false));
      giorni[giorno] = !giorni[giorno];
    });
  }

  alternaSalpata(controllo: string): void {
    this.modificaSettimana(s => (s.salpata[controllo] = !s.salpata[controllo]));
  }

  private modificaSettimana(modifica: (s: Settimana) => void): void {
    const numero = this.settimana()?.numero;
    this.statoService.aggiorna(stato => {
      const rotta = stato.rotte[stato.rotte.length - 1];
      const s = rotta?.settimane.find(x => x.numero === numero);
      if (s) modifica(s);
    });
  }

  async foto(evento: Event): Promise<void> {
    const input = evento.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    const r = this.rotta();
    if (!file || !r) return;
    this.erroreFoto.set('');
    this.leggendo.set(true);
    try {
      const layout = layoutDiario(r.righe, this.equipaggio(), this.controlli());
      this.lettura.set(await leggiFotoDiario(file, layout));
    } catch (e) {
      this.erroreFoto.set(e instanceof ErroreLettura ? e.message + '.' : 'Non sono riuscito a leggere la foto.');
    } finally {
      this.leggendo.set(false);
    }
  }

  confermaLettura(): void {
    const l = this.lettura();
    const r = this.rotta();
    if (!l || !r) return;
    this.modificaSettimana(s => {
      for (const riga of r.righe) {
        for (const m of this.membri(riga)) {
          const griglia = (s.segni[riga.id] ||= []);
          griglia[m] = Array.from({ length: 7 }, (_, g) => l.pieni.has(chiaveCerchio(riga.id, m, g)));
        }
      }
      for (const c of Object.keys(s.salpata)) s.salpata[c] = l.caselle.has(c);
    });
    this.lettura.set(null);
  }
}
