import { Component, ElementRef, HostListener, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs/operators';
import { Auth } from '../../../core/services/auth';
import { LayoutService } from '../../../core/services/layout';
import { TranslateService } from '../../../core/i18n/translate';
import { TranslatePipe } from '../../../core/i18n/translate-pipe';
import { CreditsWidget } from '../credits-widget/credits-widget';

/** Les valeurs sont des clés i18n ou, à défaut, du texte affiché tel quel. L'ordre compte : le plus précis d'abord. */
const TITLES: [string, string][] = [
  ['/dashboard', 'sidebar.dashboard'],
  ['/contacts', 'sidebar.contacts'],
  ['/groups', 'sidebar.groups'],
  ['/campagns', 'sidebar.campaigns'],
  ['/campaigns', 'sidebar.campaigns'],
  ['/templates', 'sidebar.templates'],
  ['/messages', 'sidebar.messages'],
  ['/communication', 'sidebar.communication'],
  ['/analytics', 'sidebar.analytics'],
  ['/ticketing', 'sidebar.ticketing'],
  ['/transactions', 'sidebar.transactions'],
  ['/billing', 'sidebar.billing'],
  ['/users', 'Équipe'],
  ['/roles', 'Rôles & permissions'],
  ['/settings/profile', 'user.profile'],
  ['/settings/security', 'user.security'],
  ['/settings/preferences', 'user.preferences'],
  ['/settings/company', 'Entreprise'],
  ['/settings', 'sidebar.settings'],
];

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, RouterLink, TranslatePipe, CreditsWidget],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  private router = inject(Router);
  private auth = inject(Auth);
  private host = inject(ElementRef<HTMLElement>);
  layout = inject(LayoutService);
  translate = inject(TranslateService);

  user = this.auth.currentUser;
  menuOpen = signal(false);

  private url = toSignal(
    this.router.events.pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd), map((e) => e.urlAfterRedirects)),
    { initialValue: this.router.url },
  );

  title = computed(() => {
    const u = this.url().split('?')[0];
    return TITLES.find(([prefix]) => u === prefix || u.startsWith(prefix + '/'))?.[1] ?? 'Bantoo';
  });

  initial = computed(() => (this.user()?.name?.trim()[0] ?? '?').toUpperCase());

  toggleMenu() { this.menuOpen.update((v) => !v); }
  closeMenu() { this.menuOpen.set(false); }

  toggleLang() {
    this.translate.setLang(this.translate.lang() === 'fr' ? 'en' : 'fr');
  }

  logout() {
    this.closeMenu();
    this.auth.logout();
  }

  /** Clic en dehors du menu utilisateur : on le ferme. */
  @HostListener('document:click', ['$event'])
  onDocumentClick(e: MouseEvent) {
    if (this.menuOpen() && !this.host.nativeElement.querySelector('.user-menu')?.contains(e.target as Node)) this.closeMenu();
  }

  @HostListener('document:keydown.escape')
  onEscape() { this.closeMenu(); }
}