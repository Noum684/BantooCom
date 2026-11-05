import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { EventService, TicketEvent } from '../../../../core/services/event';
import { ConfirmService } from '../../../../core/services/confirm';
import { ToastService } from '../../../../core/services/toast';
import { SectionTabs } from '../../../../shared/components/section-tabs/section-tabs';
import { EVENT_STATUS, apiError, isNoCompany, money } from '../../../../shared/utils/format';
import { TICKETING_TABS } from '../../../../shared/utils/tabs';

@Component({
  selector: 'app-event-list',
  imports: [CommonModule, FormsModule, RouterModule, SectionTabs],
  templateUrl: './event-list.html',
  styleUrls: ['../../../../shared/styles/data-pages.css'],
})
export class EventList implements OnInit {
  private svc = inject(EventService);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);

  tabs = TICKETING_TABS;
  money = money;
  STATUS = EVENT_STATUS;

  events = signal<TicketEvent[]>([]);
  loading = signal(true);
  error = signal('');
  noCompany = signal(false);
  status = '';

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.svc.list(this.status || undefined).subscribe({
      next: (list) => { this.events.set(list); this.loading.set(false); },
      error: (err) => {
        this.noCompany.set(isNoCompany(err));
        this.error.set(apiError(err, 'Impossible de charger les évènements'));
        this.loading.set(false);
      },
    });
  }

  /** Lien public de vente en ligne (à partager sur WhatsApp, réseaux sociaux…). */
  copyLink(e: TicketEvent) {
    const url = `${location.origin}/e/${e.id}`;
    navigator.clipboard?.writeText(url).then(
      () => this.toast.success('Lien de vente copié'),
      () => this.toast.error(url),
    );
  }

  pct(e: TicketEvent) {
    return e.capacity > 0 ? Math.min(100, Math.round(((e.sold ?? 0) / e.capacity) * 100)) : 0;
  }

  setStatus(e: TicketEvent, status: 'published' | 'closed') {
    this.svc.update(e.id, { status }).subscribe({
      next: () => { this.toast.success(status === 'closed' ? 'Ventes clôturées' : 'Évènement en vente'); this.load(); },
      error: (err) => this.toast.error(apiError(err)),
    });
  }

  async remove(e: TicketEvent) {
    const ok = await this.confirm.confirm({
      title: "Supprimer l'évènement",
      message: `Supprimer « ${e.title} » ? Impossible si des tickets existent.`,
      confirmText: 'Supprimer',
      danger: true,
    });
    if (!ok) return;
    this.svc.remove(e.id).subscribe({
      next: () => { this.toast.success('Évènement supprimé'); this.load(); },
      error: (err) => this.toast.error(apiError(err)),
    });
  }
}
