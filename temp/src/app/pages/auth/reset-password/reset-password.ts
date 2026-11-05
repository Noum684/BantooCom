import { HttpClient } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-reset-password',
  imports: [ReactiveFormsModule],
  templateUrl: './reset-password.html',
  styleUrl: './reset-password.css',
})
export class ResetPassword {
  form: FormGroup;
  loading = signal(false);
  success = signal('');
  error = signal('');
  token = signal('');

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router,
  ) {
    this.form = this.fb.group({
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
    }, { validators: this.passwordMatch });
  }

  ngOnInit() {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (!token) {
      this.error.set('Token manquant. Veuillez recommencer depuis l\'email.');
    } else {
      this.token.set(token);
    }
  }

  passwordMatch(group: FormGroup) {
    const p = group.get('newPassword')?.value;
    const c = group.get('confirmPassword')?.value;
    return p === c ? null : { mismatch: true };
  }

  submit() {
    if (this.form.invalid || !this.token()) return;
    this.loading.set(true);
    this.error.set('');

    this.http.post<any>(`${environment.apiUrl}/auth/reset-password`, {
      token: this.token(),
      newPassword: this.form.value.newPassword,
    }).subscribe({
      next: (res) => {
        this.success.set(res.message);
        this.loading.set(false);
        setTimeout(() => this.router.navigate(['/login']), 2500);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Token invalide ou expiré');
        this.loading.set(false);
      },
    });
  }

  get f() { return this.form.controls; }
}
