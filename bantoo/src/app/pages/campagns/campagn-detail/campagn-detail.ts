import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CampagnService, Campagn } from '../../../core/services/campagn';

@Component({
  selector: 'app-campagn-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './campagn-detail.html',
  styleUrl: './campagn-detail.css',
})
export class CampagnDetail implements OnInit {
  campagn = signal<Campagn | null>(null);
  loading = signal(true);
  sending = signal(false);

  constructor(private route: ActivatedRoute, private router: Router, private campagnService: CampagnService) { }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.campagnService.getOne(id).subscribe({
      next: (c) => { this.campagn.set(c); this.loading.set(false); },
      error: () => this.router.navigate(['/campaigns']),
    });
  }

  send() {
    const c = this.campagn();
    if (!c || !confirm(`Envoyer "${c.name}" ?`)) return;
    this.sending.set(true);
    this.campagnService.send(c.id).subscribe({
      next: (r) => { alert(`✅ ${r.sent} messages envoyés !`); this.sending.set(false); this.reload(); },
      error: (err) => { alert(err.error?.message || 'Erreur'); this.sending.set(false); },
    });
  }

  delete() {
    const c = this.campagn();
    if (!c || !confirm(`Supprimer "${c.name}" ?`)) return;
    this.campagnService.delete(c.id).subscribe(() => this.router.navigate(['/campaigns']));
  }

  reload() {
    const id = this.campagn()?.id;
    if (id) this.campagnService.getOne(id).subscribe(c => this.campagn.set(c));
  }

  get sent() {
    return this.campagn()?.messages?.filter(m => m.status === 'sent').length ?? 0;
  }
  get pending() {
    return this.campagn()?.messages?.filter(m => m.status === 'pending').length ?? 0;
  }
  get failed() {
    return this.campagn()?.messages?.filter(m => m.status === 'failed').length ?? 0;
  }
  get total() {
    return this.campagn()?.messages?.length ?? 0;
  }
  get deliveryRate() {
    return this.total ? Math.round((this.sent / this.total) * 100) : 0;
  }

  statusBadge(s: string) {
    return ({ draft: 'badge-gray', sent: 'badge-success', scheduled: 'badge-blue' } as any)[s] || 'badge-gray';
  }
  statusLabel(s: string) {
    return ({ draft: 'Brouillon', sent: 'Envoyée', scheduled: 'Programmée' } as any)[s] || s;
  }
}
