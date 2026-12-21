import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { RdAiutoFisso } from './rotta/ui';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RdAiutoFisso],
  template: `
    <router-outlet />
    <rd-aiuto-fisso />
  `,
  styles: `:host { display:block; min-height:100vh }`
})
export class App {}
