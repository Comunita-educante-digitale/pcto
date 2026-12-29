import { Component, input } from '@angular/core';

export type Animale = 'pappagallo' | 'tartaruga' | 'scimmia' | 'polpo';
export const mascotte: { id: Animale; nome: string; specie: string }[] = [
  { id: 'pappagallo', nome: 'Coco', specie: 'il pappagallo' },
  { id: 'tartaruga', nome: 'Tina', specie: 'la tartaruga' },
  { id: 'scimmia', nome: 'Nino', specie: 'la scimmietta' },
  { id: 'polpo', nome: 'Otto', specie: 'il polpo' },
];

/** Gli animali pirata che fanno da assistente. Solo disegno: il testo sta in `RdAssistente`. */
@Component({
  selector: 'rd-mascotte',
  host: { 'aria-hidden': 'true' },
  template: `
    <svg viewBox="0 0 100 100" fill="none">
      @switch (chi()) {
        @case ('pappagallo') {
          <path d="M42 82l-9 16 11-4 6 5 6-5 11 4-9-16Z" fill="#2f6fb0"/>
          <ellipse cx="50" cy="64" rx="25" ry="27" fill="#d8573c"/>
          <ellipse cx="50" cy="71" rx="14" ry="18" fill="#ffd063"/>
          <path d="M27 52q-14 16-5 32 12-4 12-26Z" fill="#187d77"/><path d="M73 52q14 16 5 32-12-4-12-26Z" fill="#187d77"/>
          <path d="M22 74q2 6 0 10 7-2 10-9ZM78 74q-2 6 0 10-7-2-10-9Z" fill="#2f6fb0"/>
          <circle cx="50" cy="38" r="22" fill="#d8573c"/>
          <ellipse cx="41" cy="39" rx="9" ry="10" fill="#fff7ea"/><ellipse cx="59" cy="39" rx="9" ry="10" fill="#fff7ea"/>
          <g class="occhi"><circle cx="42" cy="38" r="4.2" fill="#163d48"/><circle cx="58" cy="38" r="4.2" fill="#163d48"/><circle cx="43.4" cy="36.5" r="1.4" fill="#fff"/><circle cx="59.4" cy="36.5" r="1.4" fill="#fff"/></g>
          <path d="M43 45q7-5 14 0 1 9-7 14-8-5-7-14Z" fill="#f0a437"/><path d="M45 50q5 3 10 0-1 6-5 9-4-3-5-9Z" fill="#c97a16"/>
          <path d="M24 25Q28 6 50 5t26 20Q50 13 24 25Z" fill="#103e49"/><path d="M24 25q26-12 52 0l-1 4q-25-10-50 0Z" fill="#ffd063"/>
          <circle cx="50" cy="8.6" r="1.7" stroke="#fff7ea" stroke-width="1.3"/><path d="M50 10.4v7.4M47.4 12.6h5.2M45.4 14.6q.8 3.4 4.6 3.4t4.6-3.4" stroke="#fff7ea" stroke-width="1.6" stroke-linecap="round" fill="none"/>
        }
        @case ('tartaruga') {
          <path d="M16 76q-10 2-9 10 8 4 15-4ZM84 76q10 2 9 10-8 4-15-4Z" fill="#8fc27d"/>
          <ellipse cx="33" cy="92" rx="10" ry="6" fill="#8fc27d"/><ellipse cx="67" cy="92" rx="10" ry="6" fill="#8fc27d"/>
          <path d="M12 84Q14 46 50 46t38 38Q50 98 12 84Z" fill="#387b74"/>
          <path d="M36 60l14-7 14 7v14l-14 8-14-8Z" fill="#5da394"/><path d="M36 60l-13 1M64 60l13 1M36 74l-12 8M64 74l12 8M50 82v10" stroke="#5da394" stroke-width="3" stroke-linecap="round"/>
          <circle cx="50" cy="36" r="21" fill="#a9d596"/>
          <circle cx="37" cy="43" r="4" fill="#e8765c" opacity=".35"/><circle cx="63" cy="43" r="4" fill="#e8765c" opacity=".35"/>
          <g class="occhi"><circle cx="42" cy="35" r="4.2" fill="#163d48"/><circle cx="58" cy="35" r="4.2" fill="#163d48"/><circle cx="43.4" cy="33.5" r="1.4" fill="#fff"/><circle cx="59.4" cy="33.5" r="1.4" fill="#fff"/></g>
          <path d="M43 45q7 6 14 0" stroke="#2f5d44" stroke-width="2.6" stroke-linecap="round" fill="none"/>
          <path d="M28 27Q32 9 50 9t22 18q-22-9-44 0Z" fill="#d8573c"/><path d="M71 24q10-2 13 5-7 3-13-2 3 7-1 12-6-6-3-13Z" fill="#b4472c"/>
          <circle cx="40" cy="18" r="2" fill="#fff7ea"/><circle cx="51" cy="15" r="2" fill="#fff7ea"/><circle cx="61" cy="19" r="2" fill="#fff7ea"/>
        }
        @case ('scimmia') {
          <path d="M74 82q20 2 17-15-2-9-9-6" stroke="#7a4b2c" stroke-width="5" fill="none" stroke-linecap="round"/>
          <path d="M28 66q-14 6-10 20M72 66q10 6 8 18" stroke="#7a4b2c" stroke-width="8" stroke-linecap="round" fill="none"/>
          <ellipse cx="50" cy="76" rx="24" ry="20" fill="#7a4b2c"/>
          <path d="M28 66q22 9 44 0l2 14q-24 9-48 0Z" fill="#fffdf0"/><path d="M27 70q23 8 46 0M26 77q24 8 48 0" stroke="#2f6fb0" stroke-width="3.2" fill="none"/>
          <circle cx="25" cy="39" r="9" fill="#7a4b2c"/><circle cx="75" cy="39" r="9" fill="#7a4b2c"/><circle cx="25" cy="39" r="5" fill="#e9bd95"/><circle cx="75" cy="39" r="5" fill="#e9bd95"/>
          <circle cx="50" cy="38" r="23" fill="#7a4b2c"/>
          <path d="M50 33q-4-7-11-5-8 3-6 12 1 5 4 7-1 13 13 13t13-13q3-2 4-7 2-9-6-12-7-2-11 5Z" fill="#e9bd95"/>
          <g class="occhi"><circle cx="41.5" cy="38" r="4.2" fill="#163d48"/><circle cx="58.5" cy="38" r="4.2" fill="#163d48"/><circle cx="42.9" cy="36.5" r="1.4" fill="#fff"/><circle cx="59.9" cy="36.5" r="1.4" fill="#fff"/></g>
          <path d="M48 46h4" stroke="#7a4b2c" stroke-width="2.6" stroke-linecap="round"/><path d="M42 51q8 7 16 0" stroke="#7a4b2c" stroke-width="2.6" stroke-linecap="round" fill="none"/>
          <path d="M26 26Q30 8 50 8t24 18q-24-9-48 0Z" fill="#187d77"/><path d="M26 23q-10-2-13 5 7 3 13-2-3 7 1 12 6-6 3-13Z" fill="#11635c"/>
          <circle cx="39" cy="17" r="2" fill="#ffd063"/><circle cx="50" cy="14" r="2" fill="#ffd063"/><circle cx="61" cy="17" r="2" fill="#ffd063"/>
        }
        @case ('polpo') {
          <path d="M30 62q-4 18-20 17M37 68q-1 19-14 25M46 70q2 16-4 26M54 70q-2 16 4 26M63 68q1 19 14 25M70 62q4 18 20 17" stroke="#7b5cb8" stroke-width="9" stroke-linecap="round" fill="none"/>
          <path d="M24 45q0-32 26-32t26 32q0 15-6 22-20 11-40 0-6-7-6-22Z" fill="#8f6fcb"/>
          <circle cx="35" cy="55" r="4.5" fill="#e8765c" opacity=".4"/><circle cx="65" cy="55" r="4.5" fill="#e8765c" opacity=".4"/>
          <circle cx="41" cy="46" r="8" fill="#fff"/><circle cx="59" cy="46" r="8" fill="#fff"/>
          <g class="occhi"><circle cx="42" cy="46" r="4.2" fill="#163d48"/><circle cx="58" cy="46" r="4.2" fill="#163d48"/><circle cx="43.4" cy="44.5" r="1.4" fill="#fff"/><circle cx="59.4" cy="44.5" r="1.4" fill="#fff"/></g>
          <path d="M43 58q7 6 14 0" stroke="#3c2a68" stroke-width="2.6" stroke-linecap="round" fill="none"/>
          <path d="M20 28Q24 6 50 5t30 23Q50 15 20 28Z" fill="#103e49"/><path d="M20 28q30-13 60 0l-1 4q-29-11-58 0Z" fill="#ffd063"/>
          <circle cx="50" cy="13" r="3.4" fill="#fff7ea"/><path d="M45 19l10-3M45 16l10 3" stroke="#fff7ea" stroke-width="1.8" stroke-linecap="round"/>
        }
      }
    </svg>
  `,
  styles: `
    :host { display: block; flex: none; }
    svg { display: block; width: 100%; height: auto; }
    .occhi { transform-box: fill-box; transform-origin: center; }
    @media (prefers-reduced-motion: no-preference) {
      .occhi { animation: batte 5s infinite; }
      @keyframes batte { 0%, 94%, 100% { transform: none; } 97% { transform: scaleY(.1); } }
    }
  `,
})
export class RdMascotte {
  readonly chi = input<Animale>('pappagallo');
}
