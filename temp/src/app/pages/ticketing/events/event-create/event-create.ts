import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { EventPayload, EventService, EventStatus } from '../../../../core/services/event';
import { ToastService } from '../../../../core/services/toast';
import { apiError, fromLocalInput, isNoCompany, toLocalInput } from '../../../../shared/utils/format';

/** Sert à la création (/ticketing/events/create) et à la modification (/ticketing/events/:id/edit). */
@Component({
  selector: 'app-event-create',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './event-create.html',
  styleUrls: ['../../../../shared/styles/data-pages.css'],
})
export class EventCreate implements OnInit {
  private svc = inject(EventService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);

  id = this.route.snapshot.paramMap.get('id');
  loading = signal(false);
  saving = signal(false);
  error = signal('');
  noCompany = signal(false);

  form = {
    title: '', description: '', venue: '', startsAt: '', endsAt: '',
    capacity: 0, price: 0, status: 'published' as EventStatus,
  };

  ngOnInit() {
    if (!this.id) return;
    this.loading.set(true);
    this.svc.get(this.id).subscribe({
      next: (e) => {
        this.form = {
          title: e.title, description: e.description ?? '', venue: e.venue ?? '',
          startsAt: toLocalInput(e.startsAt), endsAt: toLocalInput(e.endsAt),
          capacity: e.capacity, price: e.price, status: e.status,
        };
        this.loading.set(false);
      },
      error: (err) => { this.error.set(apiError(err, 'Évènement introuvable')); this.loading.set(false); },
    });
  }

  save() {
    const f = this.form;
    if (f.title.trim().length < 2) return this.error.set("Le titre est requis (2 caractères minimum)");
    if (!f.startsAt) return this.error.set('La date de début est requise');
    if (f.endsAt && new Date(f.endsAt) < new Date(f.startsAt)) return this.error.set('La fin doit être après le début');

    const payload: EventPayload = {
      title: f.title.trim(),
      description: f.description.trim() || undefined,
      venue: f.venue.trim() || undefined,
      startsAt: fromLocalInput(f.startsAt),
      endsAt: f.endsAt ? fromLocalInput(f.endsAt) : undefined,
      capacity: Math.max(0, Math.floor(+f.capacity || 0)),
      price: Math.max(0, Math.floor(+f.price || 0)),
      status: f.status,
    };

    this.saving.set(true);
    this.error.set('');
    const req = this.id ? this.svc.update(this.id, payload) : this.svc.create(payload);
    req.subscribe({
      next: () => {
        this.toast.success(this.id ? 'Évènement mis à jour' : 'Évènement créé');
        this.router.navigate(['/ticketing']);
      },
      error: (err) => {
        this.noCompany.set(isNoCompany(err));
        this.error.set(apiError(err, "Erreur lors de l'enregistrement"));
        this.saving.set(false);
      },
    });
  }
}
