import { Component, input } from '@angular/core';

/**
 * La barca della famiglia, con gli accessori vinti (un bit per regalo, vedi `regaliBarca`).
 * Coordinate nel sistema dell'illustrazione: albero a x=122, scafo tra y=214 e y=237.
 * Si usa dentro un <svg> come <g rdBarca [vela]="…" [regali]="…" />.
 */
@Component({
  selector: 'g[rdBarca]',
  template: `
    <svg:path d="M122 98v123" stroke="#163d48" stroke-width="4"/>
    <svg:path d="M123 96l-22 6 22 8" fill="#df5939"/>
    @if (ha(0)) {
      <svg:path d="M124 96l38 6-38 7Z" fill="#ffd063"/>
      <svg:path d="M124 100l26 3-26 3Z" fill="#2f8f83"/>
    }
    <svg:path d="M116 112Q86 173 54 205l62-4Z" fill="#fffdf0"/>
    <svg:path d="M128 117q44 32 54 89l-54-5Z" [attr.fill]="vela()"/>
    @if (ha(1)) {
      <svg:path d="M130 140h19M130 160h33M130 180h42M130 196h47" stroke="#fffdf0" stroke-width="4" opacity=".75"/>
    }
    @if (ha(3)) {
      <svg:path d="M146 82q7-7 13 0 6-7 13 0" stroke="#193f49" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    }
    @if (ha(5)) {
      <svg:path d="M122 150h-12" stroke="#163d48" stroke-width="2"/>
      <svg:path d="M104 166q0-12 6-12t6 12Z" fill="#e8b23a" stroke="#8a5a14" stroke-width="1"/>
      <svg:circle cx="110" cy="168" r="1.8" fill="#8a5a14"/>
    }
    <svg:path d="M59 214h131l-22 23H82Z" fill="#133b47"/>
    <svg:path d="M65 220h120l-4 4H69Z" fill="#ffcf68"/>
    @if (ha(2)) {
      <svg:path d="M186 214v-16" stroke="#163d48" stroke-width="2.5"/>
      <svg:circle cx="186" cy="192" r="10" fill="#ffe27a" opacity=".35"/>
      <svg:rect x="181" y="187" width="10" height="11" rx="2" fill="#ffd063" stroke="#163d48" stroke-width="1.5"/>
    }
    @if (ha(4)) {
      <svg:path d="M90 212l20-10" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/>
      <svg:circle cx="111" cy="201" r="3.2" fill="#bfe6f0" stroke="#163d48" stroke-width="1.2"/>
    }
    @if (ha(6)) {
      <svg:circle cx="104" cy="228" r="6" fill="none" stroke="#e44d3a" stroke-width="4" stroke-dasharray="4.7 4.7"/>
      <svg:circle cx="104" cy="228" r="6" fill="none" stroke="#ffffff" stroke-width="4" stroke-dasharray="4.7 4.7" stroke-dashoffset="4.7"/>
    }
    @if (ha(7)) {
      <svg:circle cx="70" cy="203" r="8" fill="none" stroke="#e0a72d" stroke-width="2.5"/>
      <svg:path d="M70 193v20M60 203h20M63 196l14 14M77 196l-14 14" stroke="#e0a72d" stroke-width="1.6"/>
    }
    <svg:path d="M65 238q22-5 49 0t71 0" stroke="#eaf7dd" stroke-width="3" stroke-linecap="round"/>
  `,
})
export class RdBarca {
  readonly vela = input('#e95a36');
  readonly regali = input(0);

  ha(i: number): boolean {
    return !!(this.regali() & (1 << i));
  }
}
