import { Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export type StatsColor = 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'gray';

/**
 * Carte « indicateur » : <app-stats-card label="Tickets vendus" [value]="128" icon="confirmation_number" color="green" />
 */
@Component({
  selector: 'app-stats-card',
  imports: [CommonModule],
  templateUrl: './stats-card.html',
  styleUrl: './stats-card.css',
})
export class StatsCard {
  label = input('');
  value = input<string | number | null>(null);
  icon = input('analytics');
  color = input<StatsColor>('blue');
  /** Texte secondaire sous la valeur (ex. « sur 200 places »). */
  hint = input('');
  /** Variation en % (positive ou négative). */
  trend = input<number | null>(null);
  loading = input(false);

  display = computed(() => {
    const v = this.value();
    if (v === null || v === undefined || v === '') return '—';
    return typeof v === 'number' ? v.toLocaleString('fr-FR') : v;
  });
  trendUp = computed(() => (this.trend() ?? 0) >= 0);
  trendLabel = computed(() => {
    const t = this.trend();
    return t === null ? '' : `${t >= 0 ? '+' : ''}${t.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %`;
  });
}
