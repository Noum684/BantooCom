import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { SettingsService } from '../../../core/services/setting';
import { TwoFactorService } from '../../../core/services/two-factor';

@Component({
  selector: 'app-login',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  step = signal<1 | 2 | 3>(1);
  twoFactorToken = '';
  loading = signal(false);
  googleLoading = signal(false);
  error = signal('');
  showPassword = signal(false);
  emailValue = signal('');

  emailForm: FormGroup;
  passwordForm: FormGroup;
  codeForm: FormGroup;

  constructor(private fb: FormBuilder, private http: HttpClient, private router: Router, private route: ActivatedRoute, private settings: SettingsService, private twoFactor: TwoFactorService) {
    this.emailForm = this.fb.group({ email: ['', [Validators.required, Validators.email]] });
    this.passwordForm = this.fb.group({ password: ['', [Validators.required, Validators.minLength(6)]] });
    this.codeForm = this.fb.group({ code: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(20)]] });
    const err = this.route.snapshot.queryParamMap.get('error');
    if (err === 'google_failed') this.error.set('La connexion avec Google a échoué. Réessayez.');

    // Retour de Google pour un compte protégé par la 2FA : on saute directement à la saisie du code.
    const t = this.route.snapshot.queryParamMap.get('twoFactorToken');
    if (t) {
      this.twoFactorToken = t;
      this.step.set(3);
      // Le jeton ne doit pas rester dans l'URL (historique, partage de lien).
      this.router.navigate([], { queryParams: { twoFactorToken: null }, queryParamsHandling: 'merge', replaceUrl: true });
    }
  }

  nextStep() {
    if (this.emailForm.invalid) return;
    this.emailValue.set(this.emailForm.value.email);
    this.step.set(2); this.error.set('');
  }

  backToEmail() { this.step.set(1); this.error.set(''); this.passwordForm.reset(); this.codeForm.reset(); this.twoFactorToken = ''; }

  submit() {
    if (this.passwordForm.invalid) return;
    this.loading.set(true); this.error.set('');
    this.http.post<any>(`${environment.apiUrl}/auth/login`, {
      email: this.emailValue(), password: this.passwordForm.value.password,
    }).subscribe({
      next: (res) => {
        // Double authentification activée : on attend le code avant de donner accès.
        if (res.twoFactorRequired) {
          this.twoFactorToken = res.twoFactorToken;
          this.loading.set(false);
          this.step.set(3);
          return;
        }
        this.finishLogin(res.access_token);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Email ou mot de passe incorrect');
        this.loading.set(false);
      },
    });
  }

  /** Étape 3 : code de l'application d'authentification, ou code de secours. */
  submitCode() {
    if (this.codeForm.invalid) return;
    this.loading.set(true); this.error.set('');
    this.twoFactor.login(this.twoFactorToken, this.codeForm.value.code).subscribe({
      next: (res) => this.finishLogin(res.access_token),
      error: (err) => {
        const msg = err.error?.message || 'Code de vérification incorrect';
        // Jeton expiré (5 min) : retour au début, en gardant le message affiché.
        if (err.status === 401 && /expir/i.test(msg)) this.backToEmail();
        this.error.set(msg);
        this.loading.set(false);
      },
    });
  }

  private finishLogin(token: string) {
    localStorage.setItem('bantoo_token', token);
    this.settings.postLoginTarget().subscribe((url) => this.router.navigateByUrl(url));
  }

  loginWithGoogle() {
    this.googleLoading.set(true);
    window.location.href = `${environment.apiUrl}/auth/google`;
  }
  togglePassword() {
    this.showPassword.set(!this.showPassword());
  }
}
