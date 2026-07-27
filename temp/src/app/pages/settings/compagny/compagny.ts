import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ToastService } from '../../../core/services/toast';
import { TranslatePipe } from '../../../core/i18n/translate-pipe';

const API = 'http://localhost:3000';

@Component({
  selector: 'app-compagny',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './compagny.html',
  styleUrl: './compagny.css',
})
export class Compagny {
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  private http = inject(HttpClient);

  loading = signal(true);
  saving = signal(false);

  form: FormGroup = this.fb.group({
    name: [''],
    sector: [''],
    phone: [''],
    address: [''],
    country: ['Mali'],
  });

  constructor() {
    this.http.get<any>(`${API}/company/me`).subscribe({
      next: (company) => {
        this.form.patchValue(company);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error("Impossible de charger les informations de l'entreprise");
      },
    });
  }

  save() {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.http.patch<any>(`${API}/company/me`, this.form.value).subscribe({
      next: (company) => {
        this.form.patchValue(company);
        this.saving.set(false);
        this.toast.success("Informations de l'entreprise enregistrées");
      },
      error: () => {
        this.saving.set(false);
        this.toast.error("Impossible d'enregistrer les informations");
      },
    });
  }
}
