import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

export interface SectionTab {
  label: string;
  icon: string;
  route: string;
  /** true = actif uniquement sur la route exacte */
  exact?: boolean;
}

@Component({
  selector: 'app-section-tabs',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="tabs">
      @for (t of tabs(); track t.route) {
        <a [routerLink]="t.route" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: !!t.exact }">
          <span class="material-icons">{{ t.icon }}</span>{{ t.label }}
        </a>
      }
    </nav>
  `,
  styles: `
    .tabs { display: flex; gap: 4px; padding: 4px; background: #f3f4f6; border-radius: 12px; overflow-x: auto; width: fit-content; max-width: 100%; }
    a { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 9px; font-size: 13px; font-weight: 500; color: #6b7280; text-decoration: none; white-space: nowrap; transition: background .2s, color .2s; }
    a .material-icons { font-size: 18px; }
    a:hover { color: #111827; }
    a.active { background: #fff; color: var(--primary, #2563eb); font-weight: 700; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
  `,
})
export class SectionTabs {
  tabs = input<SectionTab[]>([]);
}
