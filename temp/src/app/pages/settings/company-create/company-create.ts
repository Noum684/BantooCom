import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { SettingsService } from '../../../core/services/setting';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-company-create',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './company-create.html',
  // Même habillage que « Nouveau groupe » (formulaire) et « Détail du groupe » (colonne info + avatar).
  styleUrls: [
    '../../groups/group-create/group-create.css',
    '../../groups/group-detail/group-detail.css',
    './company-create.css',
  ],
})
export class CompanyCreate {
  private settings = inject(SettingsService);
  private toast = inject(ToastService);
  private router = inject(Router);

  checking = signal(true);
  saving = signal(false);
  error = signal('');

  form = { name: '', phone: '', email: '', address: '', website: '' };

  constructor() {
    // Si l'utilisateur a déjà une entreprise, inutile de la recréer.
    this.settings.getCompany().subscribe({
      next: () => this.router.navigate(['/settings/company'], { replaceUrl: true }),
      error: () => this.checking.set(false),
    });
  }

  get avatarLetter(): string {
    return (this.form.name.trim()[0] || 'E').toUpperCase();
  }

  save() {
    const name = this.form.name.trim();
    if (name.length < 2) {
      this.error.set("Le nom de l'entreprise est requis (2 caractères minimum)");
      return;
    }
    const email = this.form.email.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      this.error.set('Adresse e-mail invalide');
      return;
    }

    const payload: Record<string, string> = { name };
    for (const k of ['phone', 'email', 'address', 'website'] as const) {
      const v = this.form[k].trim();
      if (v) payload[k] = v;
    }

    this.saving.set(true);
    this.error.set('');
    this.settings.createCompany(payload as any).subscribe({
      next: () => {
        this.toast.success('Entreprise enregistrée');
        this.router.navigate(['/settings/company']);
      },
      error: (err) => {
        const m = err?.error?.message;
        this.error.set((Array.isArray(m) ? m.join(' · ') : m) || "Erreur lors de l'enregistrement");
        this.saving.set(false);
      },
    });
  }

  later() {
    this.router.navigate(['/dashboard']);
  }
}
