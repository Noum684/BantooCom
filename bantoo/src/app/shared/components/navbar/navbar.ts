import { Component, EventEmitter, Output, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd, RouterLink } from '@angular/router';
import { inject } from '@angular/core';
import { filter } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs/operators';
import { Auth } from '../../../core/services/auth';
import { TranslatePipe } from '../../../core/i18n/translate-pipe';
// import { LayoutService } from '../../../core/services/layout';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, RouterLink, TranslatePipe],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  // @Output() menuClick = new EventEmitter<void>();
  private router = inject(Router);
  private auth = inject(Auth);
  private elRef = inject(ElementRef);
  // layout         = inject(LayoutService);

  menuOpen = false;

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  closeMenu() {
    this.menuOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (this.menuOpen && !this.elRef.nativeElement.contains(event.target)) {
      this.menuOpen = false;
    }
  }

  logout() {
    this.closeMenu();
    this.auth.logout();
  }

  private titles: Record<string, string> = {
    '/dashboard':    'Dashboard',
    '/contacts':     'Contacts',
    '/groups':       'Groupes',
    '/campaigns':    'Campagnes',
    '/templates':    'Templates',
    '/messages':     'Messages',
    '/communication':'Communication',
    '/analytics':    'Analytics',
    '/ticketing':    'Ticketing',
    '/transactions': 'Transactions',
    '/settings':     'Paramètres',
  };

  pageTitle = toSignal(
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      map(() => this.computeTitle()),
    ),
    { initialValue: this.computeTitle() }
  );

  private computeTitle(): string {
    const path = '/' + this.router.url.split('/')[1];
    return this.titles[path] || 'Bantoo';
  }

  
  get user() {
    return this.auth.currentUser();
  }
}