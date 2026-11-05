import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { finalize } from 'rxjs';

import { ToastService } from '../../../core/services/toast';
import { TranslatePipe } from '../../../core/i18n/translate-pipe';
import { SettingsService } from '../../../core/services/setting';

@Component({
  selector: 'app-compagny',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    RouterLinkActive,
    TranslatePipe,
  ],
  templateUrl: './compagny.html',
  styleUrl: './compagny.css',
})
export class Compagny {
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  private settingsService = inject(SettingsService);
  private router = inject(Router);

  loading = signal(true);
  saving = signal(false);
  isAdmin = signal(false);

  form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(150)]],
    phone: ['', Validators.maxLength(30)],
    email: ['', Validators.email],
    address: ['', Validators.maxLength(255)],
    website: ['', Validators.maxLength(255)],
  });

  constructor() {
    this.loadCompany();
  }

  loadCompany(): void {
    this.loading.set(true);

    this.settingsService.getCompany()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (company) => {
          this.form.patchValue({
            name: company.companyName,
            phone: company.companyPhone,
            email: company.companyEmail,
            address: company.companyAddress,
            website: company.companyWebsite,
          });

          this.isAdmin.set(company.role === 'ADMIN');

          if (!this.isAdmin()) {
            this.form.disable();
          }
        },
        error: (error) => {
          if (error.status === 404) {
            // Pas encore d'entreprise : on propose de la créer.
            this.router.navigate(['/settings/company/create'], { replaceUrl: true });
            return;
          }
          console.error('Erreur de chargement entreprise :', error);
          this.toast.error(
            "Impossible de charger les informations de l'entreprise."
          );
        },
      });
  }

  save(): void {
    if (!this.isAdmin()) {
      this.toast.error(
        'Seul l’administrateur peut modifier cette entreprise.'
      );
      return;
    }

    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();

    this.saving.set(true);

    this.settingsService.updateCompany({
      companyName: value.name ?? '',
      companyPhone: value.phone ?? '',
      companyEmail: value.email ?? '',
      companyAddress: value.address ?? '',
      companyWebsite: value.website ?? '',
    })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (response) => {
          const company = response.company;

          if (company) {
            this.form.patchValue({
              name: company.companyName,
              phone: company.companyPhone,
              email: company.companyEmail,
              address: company.companyAddress,
              website: company.companyWebsite,
            });
          }

          this.toast.success(
            'Informations de l’entreprise enregistrées.'
          );
        },
        error: (error) => {
          console.error('Erreur de sauvegarde entreprise :', error);
          const m = error?.error?.message;
          this.toast.error(
            (Array.isArray(m) ? m.join(' · ') : m) ||
            "Impossible d'enregistrer les informations."
          );
        },
      });
  }
}