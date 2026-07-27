import { Injectable, signal, effect } from '@angular/core';
import { fr } from './locales/fr';
import { en } from './locales/en';

export type Lang = 'fr' | 'en';

const STORAGE_KEY = 'bantoo_lang';
const DICTIONARIES: Record<Lang, Record<string, string>> = { fr, en };

@Injectable({ providedIn: 'root' })
export class TranslateService {
  lang = signal<Lang>(this.detectInitialLang());

  constructor() {
    effect(() => {
      const l = this.lang();
      try {
        localStorage.setItem(STORAGE_KEY, l);
      } catch { }
      if (typeof document !== 'undefined') {
        document.documentElement.lang = l;
      }
    });
  }

  private detectInitialLang(): Lang {
    try {
      const stored = localStorage.getItem(STORAGE_KEY) as Lang | null;
      if (stored === 'fr' || stored === 'en') return stored;
    } catch { }
    return 'fr';
  }

  setLang(lang: Lang) {
    this.lang.set(lang);
  }

  /** Traduit une clé pour la langue courante. Retombe sur le français puis sur la clé elle-même. */
  t(key: string): string {
    const dict = DICTIONARIES[this.lang()];
    return dict[key] ?? DICTIONARIES.fr[key] ?? key;
  }
}
