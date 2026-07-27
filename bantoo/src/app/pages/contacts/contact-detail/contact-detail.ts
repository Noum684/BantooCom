import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ContactService, ContactModel } from '../../../core/services/contact';

@Component({
  selector: 'app-contact-detail',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './contact-detail.html',
  styleUrl: './contact-detail.css',
})
export class ContactDetail implements OnInit {
  contact = signal<ContactModel | null>(null);
  loading = signal(true);
  editing = signal(false);
  saving = signal(false);
  error = signal('');
  form = { name: '', phone: '', email: '' };

  constructor(private route: ActivatedRoute, private router: Router, private contactService: ContactService) { }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.contactService.getOne(id).subscribe({
      next: (c) => { this.contact.set(c); this.form = { name: c.name, phone: c.phone, email: c.email }; this.loading.set(false); },
      error: () => this.router.navigate(['/contacts']),
    });
  }

  save() {
    if (!this.form.name || !this.form.phone) { this.error.set('Nom et téléphone requis'); return; }
    this.saving.set(true);
    this.contactService.update(this.contact()!.id, this.form).subscribe({
      next: (c) => { this.contact.set(c); this.editing.set(false); this.saving.set(false); this.error.set(''); },
      error: (err) => { this.error.set(err.error?.message || 'Erreur'); this.saving.set(false); },
    });
  }

  delete() {
    if (!confirm(`Supprimer ${this.contact()?.name} ?`)) return;
    this.contactService.delete(this.contact()!.id).subscribe(() => this.router.navigate(['/contacts']));
  }
}
