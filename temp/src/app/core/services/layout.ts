import { Injectable, inject, signal } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

const KEY = 'bantoo_sidebar_collapsed';
const MOBILE = '(max-width: 768px)';
const TABLET = '(max-width: 1024px)';

/**
 * État de la barre latérale :
 *  - bureau  : large (256 px) ou réduite en icônes (72 px) — le choix est mémorisé ;
 *  - tablette: réduite automatiquement ;
 *  - mobile  : tiroir qui glisse par-dessus la page, refermé à chaque navigation.
 */
@Injectable({ providedIn: 'root' })
export class LayoutService {
  private router = inject(Router);

  /** Barre réduite (icônes seules). Ignorée sur mobile. */
  collapsed = signal(false);
  /** Tiroir ouvert (mobile uniquement). */
  mobileOpen = signal(false);
  isMobile = signal(false);

  private preferred = this.readPreference();

  constructor() {
    const mobile = window.matchMedia(MOBILE);
    const tablet = window.matchMedia(TABLET);

    const apply = () => {
      this.isMobile.set(mobile.matches);
      if (!mobile.matches) this.mobileOpen.set(false);
      // Tablette : réduite d'office ; bureau : on retrouve le choix de l'utilisateur.
      this.collapsed.set(tablet.matches ? true : this.preferred);
    };
    apply();
    mobile.addEventListener('change', apply);
    tablet.addEventListener('change', apply);

    // Le tiroir se referme dès qu'on a choisi une page.
    this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => this.mobileOpen.set(false));
  }

  /** Bouton « menu » : tiroir sur mobile, réduction/agrandissement ailleurs. */
  toggleSidebar() {
    if (this.isMobile()) {
      this.mobileOpen.update((v) => !v);
      return;
    }
    this.preferred = !this.collapsed();
    this.collapsed.set(this.preferred);
    try { localStorage.setItem(KEY, String(this.preferred)); } catch { /* stockage indisponible */ }
  }

  closeMobile() {
    this.mobileOpen.set(false);
  }

  private readPreference(): boolean {
    try { return localStorage.getItem(KEY) === 'true'; } catch { return false; }
  }
}