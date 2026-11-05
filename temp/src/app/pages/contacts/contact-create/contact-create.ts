import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ContactService } from '../../../core/services/contact';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-contact-create',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './contact-create.html',
  styleUrl: './contact-create.css',
})
export class ContactCreate {

  constructor(
    private contactService: ContactService, 
    private router: Router,
    private toast:ToastService,
  ) { }

  saving = signal(false);
  error = signal('');
  form = { 
    name: '', 
    phone: '', 
    email: '', 
    hasConsent: false, 
    consentOrigin: 'manual' as 'manual'| 'form'| 'import'| 'api'| 'opt_in',
    consentNote: '',
    tags: ''
   };

   consentOrigins =[
    {value:'manual', label:'Ajout manuel'},
    {value:'form', label:'Formulaire web'},
    {value:'import', label:'Import fichier'},
    {value:'api', label:'API'},
    {value:'opt_in', label:'Opt-in explicite'},
   ]

  save() {
    if (!this.form.name || !this.form.phone) { this.error.set('Nom et téléphone requis'); return; }
    this.saving.set(true);
    this.error.set('');

    const tags = this.form.tags ? this.form.tags.split(',').map(t=> t.trim()).filter(Boolean) : [];
    this.contactService.create({
      name: this.form.name,
      phone: this.form.phone,
      email: this.form.email,
      hasConsent: this.form.hasConsent,
      consentOrigin: this.form.consentOrigin,
      consentNote: this.form.consentNote,
      tags,
    }).subscribe({
      next: (c) =>
        { 
          this.toast.success('Contact créé'),
          this.router.navigate(['/contacts', c.id]);
        },
      error: (err) => { this.error.set(err.error?.message || 'Erreur'); this.saving.set(false); },
    });
  }
}
