import { ActivatedRouteSnapshot, BaseRouteReuseStrategy, DetachedRouteHandle } from '@angular/router';

/**
 * La settimana in corso vive solo in memoria (niente cookie). Se aprendo «Hai bisogno di aiuto?»
 * la home venisse distrutta, si perderebbe tutto: qui viene messa da parte e ritrovata al ritorno.
 */
export class ConservaHome extends BaseRouteReuseStrategy {
  private home: DetachedRouteHandle | null = null;

  private eHome(route: ActivatedRouteSnapshot) { return route.routeConfig?.path === '' && !!route.routeConfig.component; }

  override shouldDetach(route: ActivatedRouteSnapshot): boolean { return this.eHome(route); }

  override store(route: ActivatedRouteSnapshot, handle: DetachedRouteHandle | null): void {
    if (this.eHome(route)) this.home = handle;
  }

  override shouldAttach(route: ActivatedRouteSnapshot): boolean { return this.eHome(route) && !!this.home; }

  override retrieve(route: ActivatedRouteSnapshot): DetachedRouteHandle | null { return this.eHome(route) ? this.home : null; }
}
