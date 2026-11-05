import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { SettingsService } from '../../../core/services/setting';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  step = signal<1 | 2>(1);
  loading = signal(false);
  googleLoading = signal(false);
  error = signal('');
  showPassword = signal(false);
  emailValue = signal('');

  emailForm: FormGroup;
  passwordForm: FormGroup;

  constructor(private fb: FormBuilder, private http: HttpClient, private router: Router, private route: ActivatedRoute, private settings: SettingsService) {
    this.emailForm = this.fb.group({ email: ['', [Validators.required, Validators.email]] });
    this.passwordForm = this.fb.group({ password: ['', [Validators.required, Validators.minLength(6)]] });
    const err = this.route.snapshot.queryParamMap.get('error');
    if (err === 'google_failed') this.error.set('La connexion avec Google a échoué. Réessayez.');
  }

  nextStep() {
    if (this.emailForm.invalid) return;
    this.emailValue.set(this.emailForm.value.email);
    this.step.set(2); this.error.set('');
  }

  backToEmail() { this.step.set(1); this.error.set(''); this.passwordForm.reset(); }

  submit() {
    if (this.passwordForm.invalid) return;
    this.loading.set(true); this.error.set('');
    this.http.post<any>(`${environment.apiUrl}/auth/login`, {
      email: this.emailValue(), password: this.passwordForm.value.password,
    }).subscribe({
      next: (res) => {
        localStorage.setItem('bantoo_token',
          res.access_token);
        this.settings.postLoginTarget().subscribe((url) => this.router.navigateByUrl(url));
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Email ou mot de passe incorrect');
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
}
