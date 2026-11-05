import { Component, HostListener, OnInit, computed, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet } from '@angular/router';
import { Navbar } from '../../components/navbar/navbar';
import { Sidebar } from '../../components/sidebar/sidebar';
import { ConfirmDialog } from '../../components/toast/confirm-dialog/confirm-dialog';
import { ToastContainer } from '../../components/toast/toast-container/toast-container';
import { Footer } from '../../components/footer/footer';
import { LegalConsent } from '../../components/legal-consent/legal-consent';
import { LayoutService } from '../../../core/services/layout';
import { Auth } from '../../../core/services/auth';
import { ConsentService } from '../../../core/services/consent';

@Component({
  selector: 'app-main-layout',
  imports: [CommonModule, Navbar, Sidebar, RouterOutlet, ConfirmDialog, ToastContainer, RouterModule, Footer, LegalConsent],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
})
export class MainLayout implements OnInit {
  layout = inject(LayoutService);
  private auth = inject(Auth);
  private consent = inject(ConsentService);

  showConsent = signal(false);
  userId = '';

  /** Barre réduite : seulement sur écran large (sur mobile, c'est un tiroir). */
  rail = computed(() => this.layout.collapsed() && !this.layout.isMobile());

  constructor() {
    // Tiroir ouvert : la page derrière ne défile plus.
    effect(() => {
      document.body.style.overflow = this.layout.mobileOpen() ? 'hidden' : '';
    });
  }

  ngOnInit() {
    this.userId = this.auth.currentUser()?.userId ?? '';
    // Déjà accepté sur cet appareil pour la version courante : rien à afficher.
    if (LegalConsent.hasConsented(this.userId)) return;

    // Nouvel appareil : on interroge le serveur avant de redemander.
    this.consent.status().subscribe({
      next: (s) => {
        if (s.accepted) LegalConsent.remember(this.userId);
        else this.showConsent.set(true);
      },
      error: () => this.showConsent.set(true),
    });
  }

  onConsentAccepted() {
    this.showConsent.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscape() {
    this.layout.closeMobile();
  }
}
