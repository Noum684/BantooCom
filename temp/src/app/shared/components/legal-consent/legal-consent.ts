import { Component, OnDestroy, signal, output, input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ConsentService } from '../../../core/services/consent';

/** Doit rester identique à CURRENT_LEGAL_VERSION côté backend (src/legal/legal.constants.ts). */
export const LEGAL_VERSION = '2026-10';

const keyFor = (userId?: string | null) => `bantoo_consent:${userId ?? 'anonymous'}`;

interface StoredConsent {
    version: string;
    date: string;
}

@Component({
    selector: 'app-legal-consent',
    imports: [CommonModule, FormsModule, RouterModule],
    templateUrl: './legal-consent.html',
    styleUrl: './legal-consent.css',
})
export class LegalConsent implements OnDestroy {
    private consent = inject(ConsentService);

    /** Identifiant de l'utilisateur connecté : le consentement est propre à chaque compte. */
    userId = input('');
    accepted = output<void>();

    acceptedTerms = signal(false);
    acceptedPrivacy = signal(false);
    acceptedCookies = signal(false);
    activeTab = signal<'terms' | 'privacy' | 'cookies'>('terms');
    saving = signal(false);
    error = signal('');

    constructor() {
        // La fenêtre est bloquante : on empêche le défilement de la page derrière.
        document.body.style.overflow = 'hidden';
    }

    ngOnDestroy() {
        document.body.style.overflow = '';
    }

    get canAccept(): boolean {
        return this.acceptedTerms() && this.acceptedPrivacy() && this.acceptedCookies() && !this.saving();
    }

    get allChecked(): boolean {
        return this.acceptedTerms() && this.acceptedPrivacy() && this.acceptedCookies();
    }

    toggleAll(checked: boolean) {
        this.acceptedTerms.set(checked);
        this.acceptedPrivacy.set(checked);
        this.acceptedCookies.set(checked);
    }

    accept() {
        if (!this.canAccept) return;
        this.saving.set(true);
        this.error.set('');
        // Le serveur garde la preuve (date, IP, version) ; le navigateur ne sert que de cache.
        this.consent.accept(LEGAL_VERSION).subscribe({
            next: () => {
                LegalConsent.remember(this.userId());
                this.saving.set(false);
                this.accepted.emit();
            },
            error: (err) => {
                this.saving.set(false);
                const m = err?.error?.message;
                this.error.set((Array.isArray(m) ? m.join(' · ') : m) || "Impossible d'enregistrer votre consentement. Réessayez.");
            },
        });
    }

    /** Mémorise localement l'acceptation de la version courante. */
    static remember(userId?: string | null) {
        const value: StoredConsent = { version: LEGAL_VERSION, date: new Date().toISOString() };
        try { localStorage.setItem(keyFor(userId), JSON.stringify(value)); } catch { /* stockage indisponible */ }
    }

    /** Vrai si CET utilisateur a accepté la version COURANTE des documents. */
    static hasConsented(userId?: string | null): boolean {
        try {
            const stored = localStorage.getItem(keyFor(userId));
            if (!stored) return false;
            return (JSON.parse(stored) as StoredConsent).version === LEGAL_VERSION;
        } catch { return false; }
    }
}
