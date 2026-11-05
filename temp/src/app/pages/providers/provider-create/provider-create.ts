import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProviderService } from '../../../core/services/provider';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-provider-create',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './provider-create.html',
  styleUrl: './provider-create.css',
})
export class ProviderCreate {
  saving = signal(false);
  error = signal('');
  showSecret = signal(false);
  form = { name: '', type: 'sms', apiKey: '', apiSecret: '', isActive: true };

  constructor(private providerService: ProviderService, private router: Router, private toast: ToastService) {}

  toggleSecret() { this.showSecret.set(!this.showSecret()); }

  save() {
    if (!this.form.name || !this.form.apiKey) { this.error.set('Nom et clé API requis'); return; }
    this.saving.set(true);
    this.providerService.create(this.form).subscribe({
      next: () => { this.toast.success('Provider ajouté avec succès'); this.router.navigate(['/providers']); },
      error: (err) => { this.error.set(err.error?.message || 'Erreur'); this.saving.set(false); },
    });
  }
}
