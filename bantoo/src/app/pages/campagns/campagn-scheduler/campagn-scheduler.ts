import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CampagnService, Campagn } from '../../../core/services/campagn';

@Component({
  selector: 'app-campagn-scheduler',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './campagn-scheduler.html',
  styleUrl: './campagn-scheduler.css',
})
export class CampagnScheduler implements OnInit {
  campagn = signal<Campagn | null>(null);
  loading = signal(true);
  saving = signal(false);
  error = signal('');
  success = signal('');
  scheduledAt = '';
  minDateTime = this.toLocal(new Date(Date.now() + 5 * 60000));

  quickOptions = [
    { label: 'Dans 1 heure', hours: 1 },
    { label: 'Dans 3 heures', hours: 3 },
    { label: 'Demain matin', hours: 18 },
    { label: 'Dans 1 semaine', hours: 168 },
  ];

  constructor(private route: ActivatedRoute, private router: Router, private campagnService: CampagnService) { }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.campagnService.getOne(id).subscribe({
      next: (c) => { this.campagn.set(c); this.loading.set(false); },
      error: () => this.router.navigate(['/campaigns']),
    });
  }

  setQuick(hours: number) { this.scheduledAt = this.toLocal(new Date(Date.now() + hours * 3600000)); }

  schedule() {
    if (!this.scheduledAt) { this.error.set('Choisissez une date'); return; }
    if (new Date(this.scheduledAt) <= new Date()) { this.error.set('La date doit être dans le futur'); return; }
    this.saving.set(true); this.error.set('');
    const c = this.campagn()!;
    this.campagnService.schedule(c.id, new Date(this.scheduledAt).toISOString()).subscribe({
      next: () => { this.success.set('Campagne programmée !'); this.saving.set(false); setTimeout(() => this.router.navigate(['/campaigns', c.id]), 1500); },
      error: (err) => { this.error.set(err.error?.message || 'Erreur'); this.saving.set(false); },
    });
  }

  private toLocal(d: Date): string {
    const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  }

  get formattedDate(): string {
    if (!this.scheduledAt) return '';
    return new Date(this.scheduledAt).toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
}
