import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule} from '@angular/router';
import { ContactService, ContactModel, ConsentOrigin } from '../../../core/services/contact';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-contact-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './contact-detail.html',
  styleUrl: './contact-detail.css',
})
export class ContactDetail implements OnInit {
  private contactService = inject(ContactService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  contact = signal<ContactModel | null>(null);
  loading = signal(true);
  editing = signal(false);
  saving = signal(false);
  error = signal('');
  showOptOutModal = signal(false);
  optOutReason = signal('');

  form = { name: '', phone: '', email: '', tags: '', consentNote: '' };

  consentOrigins: { value: ConsentOrigin; label: string }[] = [
    { value: 'manual', label: 'Ajout manuel' },
    { value: 'form', label: 'Formulaire web' },
    { value: 'opt_in', label: 'Opt-in explicite' },
    { value: 'import', label: 'Import fichier' },
    { value: 'api', label: 'API' },
  ];
  selectedOrigin = signal<ConsentOrigin>('manual');

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.load(id);
  }

  load(id: string) {
    this.loading.set(true);
    this.contactService.getOne(id).subscribe({
      next: (c) => {
        this.contact.set(c);
        this.form = {
          name: c.name, phone: c.phone,
          email: c.email || '',
          tags: (c.tags || []).join(', '),
          consentNote: c.consentNote || '',
        };
        this.selectedOrigin.set((c.consentOrigin as ConsentOrigin) || 'manual');
        this.loading.set(false);
      },
      error: () => this.router.navigate(['/contacts']),
    });
  }

  save() {
    if (!this.form.name || !this.form.phone) { this.error.set('Nom et téléphone requis'); return; }
    this.saving.set(true);
    const tags = this.form.tags ? this.form.tags.split(',').map(t => t.trim()).filter(Boolean) : [];
    this.contactService.update(this.contact()!.id, {
      name: this.form.name, phone: this.form.phone,
      email: this.form.email, tags, consentNote: this.form.consentNote,
    }).subscribe({
      next: (c) => {
        this.contact.set(c);
        this.editing.set(false);
        this.saving.set(false);
        this.error.set('');
        this.toast.success('Contact mis à jour');
      },
      error: (err) => { this.error.set(err.error?.message || 'Erreur'); this.saving.set(false); },
    });
  }

  grantConsent() {
    this.contactService.grantConsent(
      this.contact()!.id,
      this.selectedOrigin(),
      this.form.consentNote || undefined,
    ).subscribe({
      next: (c) => { this.contact.set(c); this.toast.success('Consentement enregistré'); },
      error: () => this.toast.error('Erreur'),
    });
  }

  confirmOptOut() {
    this.contactService.optOut(this.contact()!.id, this.optOutReason() || undefined).subscribe({
      next: () => {
        this.showOptOutModal.set(false);
        this.toast.success('Contact désabonné');
        this.load(this.contact()!.id);
      },
      error: () => this.toast.error('Erreur lors du désabonnement'),
    });
  }

  async deleteContact() {
    const ok = await this.confirm.confirm({
      title: 'Supprimer le contact',
      message: `Supprimer ${this.contact()?.name} définitivement ?`,
      confirmText: 'Supprimer', danger: true,
    });
    if (!ok) return;
    this.contactService.delete(this.contact()!.id).subscribe({
      next: () => { this.toast.success('Contact supprimé'); this.router.navigate(['/contacts']); },
      error: () => this.toast.error('Erreur'),
    });
  }

  get consentBadge() {
    const c = this.contact();
    if (!c) return { label: '', css: '', icon: '' };
    if (c.optedOut) return { label: 'Désabonné', css: 'badge-red', icon: 'do_not_disturb' };
    if (c.hasConsent) return { label: 'Consentement OK', css: 'badge-green', icon: 'verified' };
    return { label: 'Sans consentement', css: 'badge-orange', icon: 'warning' };
  }

  cancelEdit() {
    const c = this.contact();
    if (c) this.form = { name: c.name, phone: c.phone, email: c.email || '', tags: (c.tags || []).join(', '), consentNote: c.consentNote || '' };
    this.editing.set(false); this.error.set('');
  }

  originLabel(val: string): string {
    return this.consentOrigins.find(o => o.value === val)?.label || val;
  }
}
