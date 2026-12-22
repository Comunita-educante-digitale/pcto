import { Component, computed, input } from '@angular/core';
import { AvatarFoglio, capelli, maglie, pelli } from './equipaggio';

/**
 * Avatar di un membro dell'equipaggio. Migliora con i punti (foulard, berretto, stella, cappello
 * da capitano) e mostra le occhiaie a chi ha segnalato di avere dormito poco.
 */
@Component({
  selector: 'rd-avatar',
  host: { 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 80 88" fill="none">
      <circle cx="40" cy="44" r="38" fill="#d9eee9"/>
      <!-- Capelli dietro al viso -->
      @switch (stile()) {
        @case (1) { <path d="M19 38q0-24 21-24t21 24v18H19Z" [attr.fill]="tinta()"/> }
        @case (2) { <path d="M18 38q0-25 22-25t22 25l4 32H14Z" [attr.fill]="tinta()"/> }
        @case (3) { <path d="M20 30q-8 6-3 14-6 8 4 13 4 5 10 1h18q6 4 10-1 10-5 4-13 5-8-3-14-1-10-12-11-8-7-16 0-11 1-12 11Z" [attr.fill]="tinta()"/> }
        @case (4) { <circle cx="40" cy="12" r="8" [attr.fill]="tinta()"/> }
      }
      <!-- Maglia da marinaio -->
      <path d="M12 82q2-20 20-22h16q18 2 20 22Q40 92 12 82Z" [attr.fill]="maglia()"/>
      <path d="M16 72q24 8 48 0M13 79q27 9 54 0" stroke="#fffdf0" stroke-width="2.6" opacity=".85"/>
      <path d="M34 52h12v9q-6 6-12 0Z" [attr.fill]="carnagione()"/>
      <path d="M34 56q6 4 12 0v3q-6 4-12 0Z" fill="#103e49" opacity=".12"/>
      <!-- Viso -->
      <circle cx="22.5" cy="41" r="3.6" [attr.fill]="carnagione()"/>
      <circle cx="57.5" cy="41" r="3.6" [attr.fill]="carnagione()"/>
      <path d="M23 36q0-17 17-17t17 17v6q-2 15-17 15T23 42Z" [attr.fill]="carnagione()"/>
      <!-- Capelli davanti -->
      @switch (stile()) {
        @case (0) { <path d="M22 37q-2-22 18-22t18 22q-3-9-9-11-9 4-20 1-5 3-7 10Z" [attr.fill]="tinta()"/> }
        @case (1) { <path d="M22 36q0-20 18-20t18 20q-17-3-19-10-3 8-17 10Z" [attr.fill]="tinta()"/> }
        @case (2) { <path d="M22 38q-1-22 18-22t18 22q-6-4-8-12-12 1-20 0-2 8-8 12Z" [attr.fill]="tinta()"/> }
        @case (3) { <path d="M23 33q1-6 6-7 4-6 10-3 6-4 11 1 6 1 7 9-1-15-17-16T23 33Z" [attr.fill]="tinta()"/> }
        @case (4) { <path d="M22 37q0-21 18-21t18 21q-5-10-18-10t-18 10Z" [attr.fill]="tinta()"/> }
        @case (5) { <path d="M23 34q2-15 17-15t17 15q-5-8-17-8t-17 8Z" [attr.fill]="tinta()" opacity=".45"/> }
      }
      <!-- Occhi e bocca -->
      @if (stanco()) {
        <path d="M27.5 44.5q4.5 4 9 0q-1 5.5-4.5 5.5t-4.5-5.5ZM43.5 44.5q4.5 4 9 0q-1 5.5-4.5 5.5t-4.5-5.5Z" fill="#5a4a78" opacity=".5"/>
        <path d="M28.5 41q3.5 3 7 0M44.5 41q3.5 3 7 0" stroke="#163d48" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M28 36.5l7-1M45 35.5l7 1" stroke="#163d48" stroke-width="1.4" stroke-linecap="round" opacity=".6"/>
        <ellipse cx="40" cy="52" rx="2.6" ry="2" fill="#7c3b33"/>
      } @else {
        <circle cx="32" cy="40.5" r="2.5" fill="#163d48"/>
        <circle cx="48" cy="40.5" r="2.5" fill="#163d48"/>
        <circle cx="33" cy="39.5" r=".8" fill="#fff"/>
        <circle cx="49" cy="39.5" r=".8" fill="#fff"/>
        <path d="M34 48.5q6 5.5 12 0" stroke="#7c3b33" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="28" cy="46.5" r="2.6" fill="#e8765c" opacity=".3"/>
        <circle cx="52" cy="46.5" r="2.6" fill="#e8765c" opacity=".3"/>
      }
      @if (punti() >= 1) {
        <path d="M30 59q10 7 20 0l1.5 4q-11.5 7-23 0Z" fill="#d8573c"/>
        <path d="M38 65l-4 9 6-3 6 3-4-9Z" fill="#b4472c"/>
      }
      @if (punti() >= 6) {
        <path d="M56 65l2 4 4.4.6-3.2 3 .8 4.4-4-2-4 2 .8-4.4-3.2-3 4.4-.6Z" fill="#ffd063" stroke="#a36d10" stroke-width=".8"/>
      }
      @if (punti() >= 10) {
        <path d="M17 24Q14 8 40 6q26 2 23 18-23-9-46 0Z" fill="#103e49"/>
        <path d="M20 24q20-8 40 0l-1 4q-19-7-38 0Z" fill="#ffd063"/>
        <path d="M40 9v9M36 12h8M35.5 15.5q4.5 5 9 0" stroke="#ffd063" stroke-width="1.7" stroke-linecap="round"/>
      } @else if (punti() >= 3) {
        <path d="M22 22Q20 9 40 9t18 13Z" fill="#fffdf7" stroke="#a9c5c1" stroke-width="1"/>
        <path d="M21 21h38v6H21Z" fill="#2f6fb0"/>
        <circle cx="40" cy="8.5" r="3" fill="#d8573c"/>
      }
    </svg>
  `,
  styles: `
    :host { display: inline-block; width: 64px; flex: none; }
    svg { display: block; width: 100%; height: auto; }
  `,
})
export class RdAvatar {
  readonly chi = input.required<AvatarFoglio>();

  readonly stile = computed(() => this.chi().stile);
  readonly punti = computed(() => this.chi().punti);
  readonly stanco = computed(() => this.chi().stanco);
  readonly carnagione = computed(() => pelli[this.chi().pelle]);
  readonly tinta = computed(() => capelli[this.chi().colore]);
  readonly maglia = computed(() => maglie[this.chi().maglia]);
}
