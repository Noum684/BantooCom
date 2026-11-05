import { Component, computed, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ApexChart, ApexDataLabels, ApexGrid, ApexLegend, ApexStroke, ApexXAxis, NgApexchartsModule,
} from 'ng-apexcharts';

export type ChartKind = 'line' | 'area' | 'bar' | 'donut';

/**
 * Carte graphique réutilisable (ApexCharts).
 *  - courbes / barres : [series]="[{ name: 'Ventes', data: [1,2,3] }]" [categories]="['Lun','Mar','Mer']"
 *  - donut            : [series]="[10, 5, 2]" [labels]="['Valides','Utilisés','Annulés']"
 */
@Component({
  selector: 'app-charts-card',
  imports: [CommonModule, NgApexchartsModule],
  templateUrl: './charts-card.html',
  styleUrl: './charts-card.css',
})
export class ChartsCard {
  title = input('');
  subtitle = input('');
  type = input<ChartKind>('area');
  series = input<any>([]);
  categories = input<string[]>([]);
  labels = input<string[]>([]);
  colors = input<string[]>(['#2563eb', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444']);
  height = input(260);
  loading = input(false);
  emptyText = input('Aucune donnée à afficher');

  chart = computed<ApexChart>(() => ({
    type: this.type(),
    height: this.height(),
    toolbar: { show: false },
    zoom: { enabled: false },
    fontFamily: 'Inter, sans-serif',
  }));
  xaxis = computed<ApexXAxis>(() => ({ categories: this.categories(), labels: { style: { fontSize: '12px' } } }));
  stroke = computed<ApexStroke>(() => ({
    curve: 'smooth',
    width: this.type() === 'line' || this.type() === 'area' ? 2.5 : 0,
  }));
  dataLabels: ApexDataLabels = { enabled: false };
  grid: ApexGrid = { borderColor: '#f1f5f9', strokeDashArray: 4 };
  legend = computed<ApexLegend>(() => ({ show: this.type() === 'donut' || this.seriesCount() > 1, position: 'bottom' }));

  private seriesCount = computed(() => (Array.isArray(this.series()) ? this.series().length : 0));

  isEmpty = computed(() => {
    const s = this.series();
    if (!Array.isArray(s) || s.length === 0) return true;
    if (typeof s[0] === 'number') return s.every((n: number) => !n);
    return s.every((x: any) => !x?.data?.length || x.data.every((n: number) => !n));
  });
}
