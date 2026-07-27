import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ToastService } from '../../../core/services/toast';
import { TranslateService, Lang } from '../../../core/i18n/translate';
import { TranslatePipe } from '../../../core/i18n/translate-pipe';
import { inject } from '@angular/core';

interface Prefs {
  emailNotifications: boolean;
  smsAlerts: boolean;
  weeklyReport: boolean;
}

const STORAGE_KEY = 'bantoo_preferences';

@Component({
  selector: 'app-preferences',
  imports: [CommonModule, RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './preferences.html',
  styleUrl: './preferences.css',
})
export class Preferences {
  private toast = inject(ToastService);
  translate = inject(TranslateService);

  prefs = signal<Prefs>(this.load());

  private load(): Prefs {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch { }
    return { emailNotifications: true, smsAlerts: true, weeklyReport: false };
  }

  private persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.prefs()));
    this.toast.success('Préférences enregistrées');
  }

  setLanguage(lang: Lang) {
    this.translate.setLang(lang);
    this.toast.success(lang === 'fr' ? 'Langue changée en français' : 'Language switched to English');
  }

  toggle(key: keyof Prefs) {
    this.prefs.update((p) => ({ ...p, [key]: !p[key] }));
    this.persist();
  }
}
