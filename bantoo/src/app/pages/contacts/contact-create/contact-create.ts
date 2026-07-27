import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ContactService } from '../../../core/services/contact';

@Component({
  selector: 'app-contact-create',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './contact-create.html',
  styleUrl: './contact-create.css',
})
export class ContactCreate {
  saving = signal(false);
  error = signal('');
  form = { name: '', phone: '', email: '' };

  constructor(private contactService: ContactService, private router: Router) { }

  save() {
    if (!this.form.name || !this.form.phone) { this.error.set('Nom et téléphone requis'); return; }
    this.saving.set(true);
    this.contactService.create(this.form).subscribe({
      next: () => this.router.navigate(['/contacts']),
      error: (err) => { this.error.set(err.error?.message || 'Erreur'); this.saving.set(false); },
    });
  }
}
