import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CampagnService } from '../../../core/services/campagn';
import { TemplateService, Template, SMS_MAX_LENGTH } from '../../../core/services/template';

@Component({
  selector: 'app-campagn-create',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './campagn-create.html',
  styleUrl: './campagn-create.css',
})
export class CampagnCreate implements OnInit {
  readonly SMS_MAX = SMS_MAX_LENGTH;

  templates = signal<Template[]>([]);
  saving = signal(false);
  error = signal('');
  step = signal(1);

  form = { name: '', type: 'sms' as 'sms' | 'whatsapp', templateId: '', message: '' };
  selectedTemplate = signal<Template | null>(null);

  constructor(private campagnService: CampagnService, private templateService: TemplateService, private router: Router) { }

  ngOnInit() { this.templateService.getAll().subscribe(t => this.templates.set(t)); }

  /** Seuls les templates du même canal que la campagne sont proposés */
  get availableTemplates() {
    return this.templates().filter(t => t.type === this.form.type);
  }

  onTypeChange() {
    // Si le template choisi ne correspond plus au canal, on le réinitialise
    const current = this.templates().find(t => t.id === this.form.templateId);
    if (current && current.type !== this.form.type) {
      this.form.templateId = '';
      this.form.message = '';
      this.selectedTemplate.set(null);
    }
    if (this.form.type === 'sms' && this.form.message.length > this.SMS_MAX) {
      this.form.message = this.form.message.slice(0, this.SMS_MAX);
    }
  }

  onTemplateChange() {
    const t = this.templates().find(t => t.id === this.form.templateId);
    this.selectedTemplate.set(t || null);
    if (t) {
      this.form.message = this.form.type === 'sms' ? t.content.slice(0, this.SMS_MAX) : t.content;
    }
  }

  onMessageInput() {
    if (this.form.type === 'sms' && this.form.message.length > this.SMS_MAX) {
      this.form.message = this.form.message.slice(0, this.SMS_MAX);
    }
  }

  nextStep() {
    if (this.step() === 1 && !this.form.name) { this.error.set('Le nom est requis'); return; }
    if (this.step() === 2 && !this.form.templateId) { this.error.set('Choisissez un template'); return; }
    this.error.set(''); this.step.update(s => s + 1);
  }
  prevStep() { this.step.update(s => s - 1); this.error.set(''); }

  save() {
    if (!this.form.name || !this.form.templateId) { this.error.set('Nom et template requis'); return; }
    if (this.form.type === 'sms' && this.form.message.length > this.SMS_MAX) {
      this.form.message = this.form.message.slice(0, this.SMS_MAX);
    }
    this.saving.set(true);
    this.campagnService.create(this.form as any).subscribe({
      next: (c) => this.router.navigate(['/campaigns', c.id]),
      error: (err) => { this.error.set(err.error?.message || 'Erreur'); this.saving.set(false); },
    });
  }

  get isSms() {
    return this.form.type === 'sms';
  }
  get isWhatsapp() {
    return this.form.type === 'whatsapp';
  }
  get charCount() {
    return this.form.message.length;
  }
  get smsCount() {
    return Math.ceil(this.form.message.length / this.SMS_MAX) || 1;
  }
  get isNearLimit() {
    return this.isSms && this.charCount >= this.SMS_MAX - 15;
  }
}
