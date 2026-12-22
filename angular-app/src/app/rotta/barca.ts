import { Component, computed, input } from '@angular/core';

/**
 * La barca della famiglia. Ogni volta che un'area passa di livello si aggiunge un pezzo
 * (`miglioramenti`, vedi `miglioramentiBarca`): da barchetta a grande veliero a tre alberi.
 * Mostra anche i regali vinti (un bit per regalo, vedi `regaliBarca`). Coordinate dell'illustrazione: albero
 * maestro a x=122, ponte a y=214. Uso: <g rdBarca [vela]="…" [regali]="…" [miglioramenti]="…" />.
 */
@Component({
  selector: 'g[rdBarca]',
  template: `
    @if (ha(12)) {
      <svg:path d="M206 246q10-16 22-4M212 240l-4-5M226 254q10-14 20-2" stroke="#2f7f9a" stroke-width="5" fill="none" stroke-linecap="round"/>
    }
    @if (alberi() >= 1) {
      <svg:path d="M58 214v-86" stroke="#163d48" stroke-width="3.5"/>
      <svg:path d="M54 134Q38 172 30 206l24-2Z" [attr.fill]="ha(13) ? '#5f9a7c' : '#fffdf0'"/>
    }
    @if (miglioramenti() >= 4) {
      <!-- Bompresso con fiocco -->
      <svg:path [attr.d]="fiocco()" fill="#ffd9a0" stroke="#163d48" stroke-width="1"/>
      <svg:path [attr.d]="'M' + (destra() - 6) + ' 215l30-15'" stroke="#163d48" stroke-width="3.5" stroke-linecap="round"/>
    }
    @if (alberi() >= 2) {
      <svg:path d="M204 214v-92" stroke="#163d48" stroke-width="3.5"/>
      <svg:path d="M208 128q24 30 28 78l-28-2Z" [attr.fill]="vela()"/>
    }
    <svg:path d="M122 98v123" stroke="#163d48" stroke-width="4"/>
    <svg:path d="M123 96l-22 6 22 8" fill="#df5939"/>
    @if (ha(0)) {
      <svg:path d="M124 96l38 6-38 7Z" fill="#ffd063"/>
      <svg:path d="M124 100l26 3-26 3Z" fill="#2f8f83"/>
    }
    <svg:path d="M116 112Q86 173 54 205l62-4Z" [attr.fill]="ha(13) ? '#7fb79a' : '#fffdf0'"/>
    <svg:path d="M128 117q44 32 54 89l-54-5Z" [attr.fill]="ha(13) ? '#3f7d6a' : vela()"/>
    @if (ha(13)) {
      <svg:circle cx="92" cy="170" r="7" fill="#2f6a55" opacity=".7"/>
      <svg:circle cx="106" cy="146" r="5" fill="#a3c9a8" opacity=".8"/>
      <svg:circle cx="146" cy="150" r="8" fill="#9cc7b0" opacity=".7"/>
      <svg:circle cx="160" cy="184" r="6" fill="#244f45" opacity=".7"/>
    }
    @if (ha(1)) {
      <svg:path d="M130 140h19M130 160h33M130 180h42M130 196h47" stroke="#fffdf0" stroke-width="4" opacity=".75"/>
    }
    @if (ha(15)) {
      <svg:circle cx="146" cy="168" r="9" fill="#ffe08a" stroke="#c48d1c" stroke-width="2"/>
      <svg:path d="M146 158l3 10-3 10-3-10ZM136 168l10-3 10 3-10 3Z" fill="#c48d1c"/>
    }
    @if (ha(3)) {
      <svg:path d="M146 82q7-7 13 0 6-7 13 0" stroke="#193f49" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    }
    @if (ha(5)) {
      <svg:path d="M122 150h-12" stroke="#163d48" stroke-width="2"/>
      <svg:path d="M104 166q0-12 6-12t6 12Z" fill="#e8b23a" stroke="#8a5a14" stroke-width="1"/>
      <svg:circle cx="110" cy="168" r="1.8" fill="#8a5a14"/>
    }
    @if (ha(9)) {
      <svg:path d="M96 214v-40" stroke="#8a5a2b" stroke-width="2.5"/>
      <svg:path d="M96 178q13 14 26 0" stroke="#e46b52" stroke-width="4" fill="none"/>
      <svg:path d="M96 178q13 14 26 0" stroke="#ffd063" stroke-width="1.5" fill="none" stroke-dasharray="3 3"/>
    }
    @if (miglioramenti() >= 3) {
      <!-- Cabina di coperta -->
      <svg:path d="M134 214v-19h42v19Z" fill="#b9793f"/>
      <svg:path d="M130 195l5-7h40l5 7Z" fill="#7d4a22"/>
      <svg:path d="M141 199h8v6h-8ZM157 199h8v6h-8Z" fill="#ffe9a8" stroke="#7d4a22" stroke-width="1.2"/>
    }
    @if (miglioramenti() >= 6) {
      <!-- Ponte di poppa -->
      <svg:path d="M25 215v-17h33v17Z" fill="#8a5a2b"/>
      <svg:path d="M23 198h37M26 198v-8M36 198v-8M46 198v-8M56 198v-8M23 190h37" stroke="#ffcf68" stroke-width="2"/>
      <svg:path d="M32 203h7v6h-7ZM45 203h7v6h-7Z" fill="#ffe9a8"/>
    }
    <svg:path [attr.d]="scafo()" fill="#133b47"/>
    @if (miglioramenti() >= 1) {
      <!-- Scafo rinforzato: assi e costole di legno -->
      <svg:path [attr.d]="assi()" stroke="#c98b4b" stroke-width="3" fill="none"/>
    }
    <svg:path [attr.d]="fascia()" fill="#ffcf68"/>
    @if (miglioramenti() >= 7) {
      <!-- Polena dorata -->
      <svg:path d="M230 216q14-2 15-14 7 2 5 10-4 12-20 12Z" fill="#e8b23a" stroke="#8a5a14" stroke-width="1"/>
      <svg:circle cx="248" cy="200" r="4.5" fill="#e8b23a" stroke="#8a5a14" stroke-width="1"/>
    }
    @if (miglioramenti() >= 8) {
      @for (x of [66, 90, 126, 150, 174, 198]; track x) {
        <svg:circle [attr.cx]="x" cy="235" r="4" fill="#ffe9a8" stroke="#c98b4b" stroke-width="1.6"/>
      }
    }
    @for (s of stelle(); track s) {
      <svg:path [attr.d]="'M' + s + ' 216.6l1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.5Z'" fill="#d8573c"/>
    }
    @if (ha(2)) {
      <svg:path d="M186 214v-16" stroke="#163d48" stroke-width="2.5"/>
      <svg:circle cx="186" cy="192" r="10" fill="#ffe27a" opacity=".35"/>
      <svg:rect x="181" y="187" width="10" height="11" rx="2" fill="#ffd063" stroke="#163d48" stroke-width="1.5"/>
    }
    @if (ha(4)) {
      <svg:path d="M100 212l16-9" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/>
      <svg:circle cx="117" cy="202" r="3.2" fill="#bfe6f0" stroke="#163d48" stroke-width="1.2"/>
    }
    @if (ha(10)) {
      <svg:rect x="132" y="203" width="15" height="11" rx="2" fill="#8a5a2b"/>
      <svg:path d="M132 207h15M139 203v11" stroke="#e8b23a" stroke-width="1.6"/>
    }
    @if (ha(11)) {
      <svg:rect x="150" y="209" width="13" height="5" fill="#2f8f83"/>
      <svg:rect x="151" y="204" width="11" height="5" fill="#e46b52"/>
      <svg:rect x="152" y="199" width="10" height="5" fill="#ffd063"/>
    }
    @if (ha(8)) {
      <svg:path d="M166 199h10l-5 7 5 7h-10l5-7Z" fill="#f4d58d" stroke="#8a5a14" stroke-width="1.2"/>
    }
    @if (ha(14)) {
      <svg:path d="M76 205h16M79 205v9M89 205v9" stroke="#8a5a2b" stroke-width="2"/>
      <svg:circle cx="81" cy="203" r="2" fill="#ffffff"/>
      <svg:circle cx="87" cy="203" r="2" fill="#ffffff"/>
    }
    @if (ha(6)) {
      <svg:circle cx="104" cy="228" r="6" fill="none" stroke="#e44d3a" stroke-width="4" stroke-dasharray="4.7 4.7"/>
      <svg:circle cx="104" cy="228" r="6" fill="none" stroke="#ffffff" stroke-width="4" stroke-dasharray="4.7 4.7" stroke-dashoffset="4.7"/>
    }
    @if (ha(7)) {
      <svg:circle cx="70" cy="203" r="8" fill="none" stroke="#e0a72d" stroke-width="2.5"/>
      <svg:path d="M70 193v20M60 203h20M63 196l14 14M77 196l-14 14" stroke="#e0a72d" stroke-width="1.6"/>
    }
    <svg:path [attr.d]="scia()" stroke="#eaf7dd" stroke-width="3" stroke-linecap="round"/>
  `,
})
export class RdBarca {
  readonly vela = input('#e95a36');
  readonly regali = input(0);
  /** Somma dei livelli raggiunti nelle aree: ogni passaggio aggiunge un pezzo (vedi `miglioramentiBarca`). */
  readonly miglioramenti = input(0);

  /** Alberi oltre al maestro. */
  readonly alberi = computed(() => this.miglioramenti() >= 5 ? 2 : this.miglioramenti() >= 2 ? 1 : 0);
  readonly destra = computed(() => this.alberi() === 2 ? 236 : 190);
  readonly scafo = computed(() => this.miglioramenti() >= 8 ? 'M24 214h216l-26 32H50Z'
    : ['M59 214h131l-22 23H82Z', 'M30 214h160l-22 23H52Z', 'M30 214h206l-26 23H52Z'][this.alberi()]);
  readonly fascia = computed(() => this.miglioramenti() >= 8 ? 'M28 217h208l-6 8H35Z'
    : ['M65 220h120l-4 4H69Z', 'M36 220h149l-4 4H40Z', 'M36 220h194l-4 4H40Z'][this.alberi()]);
  readonly assi = computed(() => this.miglioramenti() >= 8 ? 'M46 243h172M112 226v17'
    : ['M75 230h100M96 225v11M124 225v11M152 225v11', 'M46 230h129M70 225v11M124 225v11M152 225v11',
      'M46 230h171M70 225v11M124 225v11M178 225v11'][this.alberi()]);
  readonly scia = computed(() => this.miglioramenti() >= 8 ? 'M34 247q48-5 98 0t98 0'
    : ['M65 238q22-5 49 0t71 0', 'M36 238q36-5 75 0t75 0', 'M36 238q48-5 96 0t96 0'][this.alberi()]);
  readonly fiocco = computed(() => this.alberi() === 2 ? 'M206 126L258 202l-22 5Z' : 'M124 108L212 202l-28 4Z');
  /** Una stella per ogni livello oltre l'ottavo, lungo la fiancata. */
  readonly stelle = computed(() => Array.from({ length: Math.max(0, this.miglioramenti() - 8) }, (_, i) => 40 + i * 12.4));

  ha(i: number): boolean {
    return !!(this.regali() & (1 << i));
  }
}
