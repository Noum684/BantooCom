import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TemplateService, SMS_MAX_LENGTH } from '../../../core/services/template';

@Component({
  selector: 'app-template-create',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './template-create.html',
  styleUrl: './template-create.css',
})
export class TemplateCreate {
  readonly SMS_MAX = SMS_MAX_LENGTH;

  saving = signal(false);
  uploading = signal(false);
  error = signal('');

  form = {
    name: '',
    type: 'sms' as 'sms' | 'whatsapp',
    content: '',
    imageUrl: '',
  };

  imagePreview = signal<string>('');
  imageMode = signal<'upload' | 'url'>('upload');
  externalUrl = '';

  constructor(private templateService: TemplateService, private router: Router) { }

  /** Sur SMS, le contenu est tronqué en direct dès qu'il dépasse la limite */
  onContentInput() {
    if (this.form.type === 'sms' && this.form.content.length > this.SMS_MAX) {
      this.form.content = this.form.content.slice(0, this.SMS_MAX);
    }
  }

  onTypeChange() {
    this.error.set('');
    if (this.form.type === 'sms') {
      // On bascule en SMS : on tronque le contenu existant et on vide l'image
      if (this.form.content.length > this.SMS_MAX) {
        this.form.content = this.form.content.slice(0, this.SMS_MAX);
      }
      this.form.imageUrl = '';
      this.imagePreview.set('');
    }
  }

  get charCount() {
    return this.form.content.length;
  }
  get isSmsNearLimit() {
    return this.form.type === 'sms' && this.charCount >= this.SMS_MAX - 15;
  }
  get isSms() {
    return this.form.type === 'sms';
  }
  get isWhatsapp() {
    return this.form.type === 'whatsapp';
  }

  setImageMode(mode: 'upload' | 'url') {
    this.imageMode.set(mode);
    this.form.imageUrl = '';
    this.imagePreview.set('');
    this.externalUrl = '';
  }

  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.error.set('Seules les images sont autorisées');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      this.error.set('Image trop lourde (max 5 Mo)');
      return;
    }

    this.error.set('');
    this.uploading.set(true);

    // Aperçu local immédiat
    const reader = new FileReader();
    reader.onload = (e) => this.imagePreview.set(e.target?.result as string);
    reader.readAsDataURL(file);

    this.templateService.uploadImage(file).subscribe({
      next: (res) => {
        this.form.imageUrl = res.imageUrl;
        this.uploading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Erreur lors de l\'upload');
        this.uploading.set(false);
        this.imagePreview.set('');
      },
    });
  }

  applyExternalUrl() {
    if (!this.externalUrl.trim()) return;
    this.form.imageUrl = this.externalUrl.trim();
    this.imagePreview.set(this.externalUrl.trim());
  }

  removeImage() {
    this.form.imageUrl = '';
    this.imagePreview.set('');
    this.externalUrl = '';
  }

  save() {
    if (!this.form.name || !this.form.content) {
      this.error.set('Nom et contenu requis');
      return;
    }
    if (this.isSms && this.form.content.length > this.SMS_MAX) {
      this.form.content = this.form.content.slice(0, this.SMS_MAX);
    }

    this.saving.set(true);
    const payload: any = {
      name: this.form.name,
      type: this.form.type,
      content: this.form.content,
    };
    if (this.isWhatsapp && this.form.imageUrl) {
      payload.imageUrl = this.form.imageUrl;
    }

    this.templateService.create(payload).subscribe({
      next: () => this.router.navigate(['/templates']),
      error: (err) => {
        this.error.set(err.error?.message || 'Erreur lors de la création');
        this.saving.set(false);
      },
    });
  }
}
