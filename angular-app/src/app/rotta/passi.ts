import { Component, input, output } from '@angular/core';

/** A che punto siamo: i passi già fatti si possono toccare per tornare indietro. */
@Component({
  selector: 'rd-passi',
  template: `
    <nav aria-label="Passi per preparare il foglio">
      <p>Passo {{ attuale() + 1 }} di {{ passi.length }}</p>
      <ol>
        @for (nome of passi; track nome; let i = $index) {
          <li [class.fatto]="i < attuale()" [class.qui]="i === attuale()" [attr.aria-current]="i === attuale() ? 'step' : null">
            @if (i < attuale()) {
              <button (click)="vai.emit(i)" [attr.aria-label]="'Torna a ' + nome"><i aria-hidden="true">✓</i>{{ nome }}</button>
            } @else {
              <span><i aria-hidden="true">{{ i + 1 }}</i>{{ nome }}</span>
            }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: `
    nav { margin: 0 0 20px; }
    p { margin: 0 0 4px; font-size: 13px; font-weight: 700; color: #385960; }
    ol { list-style: none; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); padding: 0; margin: 0; }
    li { position: relative; }
    li + li::before { content: ''; position: absolute; top: 17px; right: calc(50% + 15px); left: calc(-50% + 15px); height: 2px; background: #cfd9d1; }
    li.fatto::before, li.qui::before { background: #086961; }
    button, span { display: flex; flex-direction: column; align-items: center; gap: 3px; width: 100%; min-height: 48px; padding: 5px 0 0; border: 0; background: none; font: 600 13px/1.2 'DM Sans', 'Segoe UI', sans-serif; color: #4c6267; }
    button { cursor: pointer; color: #086961; text-decoration: underline; text-underline-offset: 3px; }
    button:focus-visible { outline: 3px solid #9c5200; outline-offset: 2px; border-radius: 8px; }
    i { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; border: 2px solid #a9bbb3; background: #fbf8ef; font-style: normal; font-size: 13px; }
    .fatto i { background: #086961; border-color: #086961; color: white; }
    .qui span { color: #103e49; font-weight: 800; }
    .qui i { border-color: #086961; color: #086961; box-shadow: 0 0 0 3px #d7f1e7; }
    @media (max-width: 760px) {
      nav { margin-bottom: 14px; }
      p { display: none; }
      button, span { font-size: 12px; }
    }
  `,
})
export class RdPassi {
  readonly attuale = input(0);
  readonly vai = output<number>();
  readonly passi = ['Equipaggio', 'Aree', 'Missioni', 'Classe', 'Foglio'];
}
