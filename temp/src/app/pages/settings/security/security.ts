import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Auth } from '../../../core/services/auth';
import { ToastService } from '../../../core/services/toast';
import { TranslatePipe } from '../../../core/i18n/translate-pipe';
import { environment } from '../../../../environments/environment';

const API = environment.apiUrl;

@Component({
  selector: 'app-security',
  imports: [CommonModule, RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './security.html',
  styleUrl: './security.css',
})
export class Security {
  private auth = inject(Auth);
  private http = inject(HttpClient);
  private toast = inject(ToastService);

  sending = signal(false);
  sent = signal(false);

  get user() {
    return this.auth.currentUser();
  }

  sendResetLink() {
    const email = this.user?.email;
    if (!email) return;
    this.sending.set(true);
    this.sent.set(false);
    this.http.post<any>(`${API}/auth/forgot-password`, { email }).subscribe({
      next: () => {
        this.sending.set(false);
        this.sent.set(true);
        this.toast.success('Lien de réinitialisation envoyé par email');
      },
      error: (err) => {
        this.sending.set(false);
        this.toast.error(err.error?.message || "Impossible d'envoyer le lien");
      },
    });
  }
}
