import { Component, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

/** Barra superiore comune alle pagine della Rotta Digitale. */
@Component({
  selector: 'rd-top',
  imports: [RouterLink],
  template: `
    <header class="rd-top">
      <a routerLink="/rotta" class="rd-brand">⛵ Rotta Digitale <small>{{ sottotitolo() }}</small></a>
      <nav class="d-flex gap-2 flex-wrap justify-content-end">
        <a routerLink="/" class="rd-btn ghost piccolo">← Torna alle missioni</a>
        <a routerLink="/rotta/diario" class="rd-btn ghost piccolo">Diario</a>
      </nav>
    </header>
  `,
})
export class RdTop {
  readonly sottotitolo = input('Regole digitali di famiglia, tra due estremi');
}

/** Link sempre presente: chi ha bisogno di aiuto non deve prima fare un test. */
@Component({
  selector: 'rd-aiuto-fisso',
  imports: [RouterLink],
  template: `
    <!-- Sulla pagina di aiuto il pulsante coprirebbe i contatti -->
    @if (!router.url.startsWith('/rotta/pilota')) {
      <a class="rd-aiuto-fisso" routerLink="/rotta/pilota" [queryParams]="{ fonte: 'link' }">🛟 Serve aiuto adesso?</a>
    }
  `,
})
export class RdAiutoFisso {
  readonly router = inject(Router);
}
