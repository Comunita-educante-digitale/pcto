import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Risultati } from './pages/risultati/risultati';
import { Test } from './pages/test/test';
import { ComeNasce } from './pages/come-nasce/come-nasce';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'come-nasce', component: ComeNasce },
  { path: 'risultati', component: Risultati },
  { path: 'test', component: Test },
  { path: 'test-risultati', loadComponent: () => import('./pages/test-risultati/test-risultati').then(m => m.TestRisultati) },
  // Rotta Digitale (anteprima): caricate solo quando servono, per non appesantire la home.
  { path: 'rotta', loadComponent: () => import('./rotta/pages/rotta-home').then(m => m.RottaHome) },
  { path: 'rotta/pilota', loadComponent: () => import('./rotta/pages/pilota').then(m => m.Pilota) },
  { path: 'rotta/check', loadComponent: () => import('./rotta/pages/check').then(m => m.CheckGenitori) },
  { path: 'rotta/dotazioni', loadComponent: () => import('./rotta/pages/dotazioni').then(m => m.Dotazioni) },
  { path: 'rotta/ragazzi', loadComponent: () => import('./rotta/pages/ragazzi').then(m => m.RottaRagazzi) },
  { path: 'rotta/confronto', loadComponent: () => import('./rotta/pages/confronto').then(m => m.Confronto) },
  { path: 'rotta/carta', loadComponent: () => import('./rotta/pages/carta').then(m => m.CartaNautica) },
  { path: 'rotta/diario', loadComponent: () => import('./rotta/pages/diario').then(m => m.Diario) },
  { path: 'rotta/punto-nave', loadComponent: () => import('./rotta/pages/punto-nave').then(m => m.PuntoNave) },
  { path: 'rotta/traversata', loadComponent: () => import('./rotta/pages/traversata').then(m => m.Traversata) },
  { path: 'rotta/stampe', loadComponent: () => import('./rotta/pages/stampe').then(m => m.Stampe) },
  { path: '**', redirectTo: '' }
];
