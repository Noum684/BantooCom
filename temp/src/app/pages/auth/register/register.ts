import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-register',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class Register {
  step = signal<1 | 2 | 3 | 4>(1);
  loading = signal(false);
  googleLoading = signal(false);
  error = signal('');
  showPassword = signal(false);
  showConfirm = signal(false);

  step1: FormGroup;
  company: FormGroup;
  step2: FormGroup;

  perks = [
    { icon: 'sms', title: '500 messages offerts', desc: 'SMS + WhatsApp pour tester' },
    { icon: 'bolt', title: 'Opérationnel en 2 minutes', desc: 'Aucune configuration requise' },
    { icon: 'bar_chart', title: 'Analytics en temps réel', desc: 'Suivez vos taux de livraison' },
    { icon: 'lock', title: 'Données sécurisées', desc: 'Chiffrement et HTTPS' },
  ];

  constructor(private fb: FormBuilder, private http: HttpClient, private router: Router) {
    this.step1 = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
    });
    this.company = this.fb.group({
      companyName: ['', [Validators.minLength(2), Validators.maxLength(150)]],
      companyPhone: ['', Validators.maxLength(30)],
      companyEmail: ['', Validators.email],
      companyAddress: ['', Validators.maxLength(255)],
      companyWebsite: ['', Validators.maxLength(255)],
    });
    this.step2 = this.fb.group({
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', Validators.required],
    }, { validators: this.passwordMatch });
  }

  passwordMatch(g: FormGroup) {
    return g.get('password')?.value === g.get('confirmPassword')?.value ? null : { mismatch: true };
  }

  get strength(): number {
    const p = this.step2.get('password')?.value || '';
    if (!p) return 0;
    let s = 0;
    if (p.length >= 6) s++;
    if (p.length >= 10) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  }
  get strengthLabel() {
    return ['', 'Très faible', 'Faible', 'Moyen', 'Fort', 'Très fort'][this.strength] || '';
  }
  get strengthColor() {
    return ['', '#ef4444', '#f59e0b', '#eab308', '#10b981', '#059669'][this.strength] || '#e5e7eb';
  }

  nextStep() {
    if (this.step1.invalid) { this.step1.markAllAsTouched(); return; }
    this.error.set('');
    this.step.set(2);
  }

  nextFromCompany() {
    const v = this.company.value;
    const filled = Object.values(v).some((x) => String(x ?? '').trim());
    if (filled && !String(v.companyName ?? '').trim()) {
      const ctrl = this.company.get('companyName')!;
      ctrl.setErrors({ required: true });
      ctrl.markAsTouched();
      return;
    }
    if (this.company.invalid) { this.company.markAllAsTouched(); return; }
    this.error.set('');
    this.step.set(3);
  }

  skipCompany() {
    this.company.reset({ companyName: '', companyPhone: '', companyEmail: '', companyAddress: '', companyWebsite: '' });
    this.error.set('');
    this.step.set(3);
  }

  /** Champs entreprise : envoyés seulement si un nom est saisi. */
  private companyPayload() {
    const v = this.company.value;
    const name = String(v.companyName ?? '').trim();
    if (!name) return {};
    const out: Record<string, string> = { companyName: name };
    for (const k of ['companyPhone', 'companyEmail', 'companyAddress', 'companyWebsite']) {
      const val = String(v[k] ?? '').trim();
      if (val) out[k] = val;
    }
    return out;
  }

  private errorMessage(err: any, fallback: string): string {
    const m = err?.error?.message;
    return Array.isArray(m) ? m.join(' · ') : (m || fallback);
  }

  submit() {
    if (this.step2.invalid) { this.step2.markAllAsTouched(); return; }
    this.loading.set(true);
    this.error.set('');
    this.http.post<any>(`${environment.apiUrl}/auth/register`, {
      name: this.step1.value.name,
      email: this.step1.value.email,
      password: this.step2.value.password,
      ...this.companyPayload(),
    }).subscribe({
      next: () => { this.step.set(4); this.loading.set(false); },
      error: (err) => {
        this.error.set(this.errorMessage(err, 'Erreur lors de l\'inscription'));
        this.loading.set(false);
      },
    });
  }

  loginWithGoogle() {
    this.googleLoading.set(true);
    window.location.href = `${environment.apiUrl}/auth/google`;
  }
  togglePassword() {
    this.showPassword.set(!this.showPassword());
  }
  toggleConfirm() {
    this.showConfirm.set(!this.showConfirm());
  }
  get f1() {
    return this.step1.controls;
  }
  get fc() {
    return this.company.controls;
  }
  get f2() {
    return this.step2.controls;
  }
}
