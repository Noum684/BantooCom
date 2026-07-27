import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ToastService } from '../../core/services/toast';
import { TranslatePipe } from '../../core/i18n/translate-pipe';
import { RouterModule } from '@angular/router';

const API = 'http://localhost:3000';

interface SentItem {
  channel: 'sms' | 'whatsapp';
  phone: string;
  message: string;
  status: 'success' | 'error';
  time: Date;
}

@Component({
  selector: 'app-communication',
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe, RouterModule],
  templateUrl: './communication.html',
  styleUrl: './communication.css',
})
export class Communication {
  private fb = inject(FormBuilder);
  private http = inject(HttpClient);
  private toast = inject(ToastService);

  channel = signal<'sms' | 'whatsapp'>('sms');
  sending = signal(false);
  history = signal<SentItem[]>([]);

  form: FormGroup = this.fb.group({
    phone: ['', [Validators.required, Validators.minLength(8)]],
    message: ['', [Validators.required, Validators.maxLength(600)]],
  });

  setChannel(c: 'sms' | 'whatsapp') {
    this.channel.set(c);
  }

  get charCount() {
    return (this.form.value.message || '').length;
  }

  get smsSegments() {
    // 160 caractères par segment SMS classique (GSM-7)
    return Math.max(1, Math.ceil(this.charCount / 160));
  }

  get f() {
    return this.form.controls;
  }

  send() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { phone, message } = this.form.value;
    const endpoint = this.channel() === 'sms' ? 'sms' : 'whatsapp';

    this.sending.set(true);
    this.http.post<any>(`${API}/communication/${endpoint}`, { phone, message }).subscribe({
      next: () => {
        this.sending.set(false);
        this.pushHistory(phone, message, 'success');
        this.toast.success('Message envoyé avec succès');
        this.form.reset();
      },
      error: (err) => {
        this.sending.set(false);
        this.pushHistory(phone, message, 'error');
        this.toast.error(err.error?.message || "Échec de l'envoi du message");
      },
    });
  }

  private pushHistory(phone: string, message: string, status: 'success' | 'error') {
    this.history.update((h) => [
      { channel: this.channel(), phone, message, status, time: new Date() },
      ...h,
    ].slice(0, 20));
  }
}
