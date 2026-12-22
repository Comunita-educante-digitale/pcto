import { Component, computed, input } from '@angular/core';
import { aree } from './missioni';

const metalli = [
  { nome: 'di bronzo', chiaro: '#eab487', scuro: '#a9622f' },
  { nome: 'd’argento', chiaro: '#e6ebee', scuro: '#76858c' },
  { nome: 'd’oro', chiaro: '#ffdf7e', scuro: '#b07a10' },
];
const nastri = ['#d8573c', '#574e92', '#187d77', '#d99a1e', '#c4487a', '#2f6fb0', '#e07b39', '#5f8f3a'];

/** Medaglia di un'area: simbolo e nastro cambiano con l'area, il metallo con il livello (1-3). */
@Component({
  selector: 'rd-medaglia',
  template: `
    <svg viewBox="0 0 48 60" role="img" [attr.aria-label]="nome()">
      <path d="M12 0h10l6 22-10 4ZM36 0H26l-6 22 10 4Z" [attr.fill]="nastro()"/>
      <path d="M17 0h3l5 20-3 2Z" fill="#fff" opacity=".45"/>
      <circle cx="24" cy="38" r="20" [attr.fill]="metallo().scuro"/>
      <circle cx="24" cy="38" r="17" [attr.fill]="metallo().chiaro"/>
      <g transform="translate(13 27) scale(.92)" fill="none" stroke="#103e49" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">
        <path [attr.d]="simbolo()"/>
      </g>
      <circle cx="39" cy="51" r="8.5" fill="#103e49" stroke="#fff" stroke-width="1.5"/>
      <text x="39" y="55" text-anchor="middle" font-size="11.5" font-weight="800" fill="#fff">{{ livello() }}</text>
    </svg>
  `,
  styles: `
    :host { display: inline-block; width: 40px; flex: none; }
    svg { display: block; width: 100%; height: auto; }
  `,
})
export class RdMedaglia {
  readonly area = input(0);
  readonly livello = input(1);

  readonly metallo = computed(() => metalli[Math.max(0, Math.min(2, this.livello() - 1))]);
  readonly nastro = computed(() => nastri[this.area()]);
  readonly simbolo = computed(() => aree[this.area()].simbolo);
  readonly nome = computed(() => `Medaglia ${this.metallo().nome} «${aree[this.area()].titolo}», livello ${this.livello()}`);
}
