import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { GroupService } from '../../../core/services/group';
import { ContactModel, ContactService } from '../../../core/services/contact';
import { ToastService } from '../../../core/services/toast';
type Filter = 'all' | 'consent' | 'selected';
/** Nombre de lignes affichées en même temps (la sélection, elle, porte sur toute la liste filtrée). */
const PAGE = 150;
@Component({
  selector: 'app-group-create',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './group-create.html',
  styleUrl: './group-create.css',
})
export class GroupCreate implements OnInit {
  private groupService = inject(GroupService);
  private contactService = inject(ContactService);
  private toast = inject(ToastService);
  private router = inject(Router);
  saving = signal(false);
  error = signal('');
  form = { name: '', description: '' };
  // ── Sélecteur de contacts ──
  contacts = signal<ContactModel[]>([]);
  loadingContacts = signal(true);
  contactsError = signal('');
  query = signal('');
  filter = signal<Filter>('all');
  selected = signal<ReadonlySet<string>>(new Set());
  limit = signal(PAGE);
  /** Un contact désinscrit ne reçoit plus de messages : on ne le sélectionne pas par erreur. */
  selectable = (c: ContactModel) => !c.optedOut;
  filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    const f = this.filter();
    const sel = this.selected();
    return this.contacts().filter((c) => {
      if (f === 'consent' && !(c.hasConsent && !c.optedOut)) return false;
      if (f === 'selected' && !sel.has(c.id)) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q) || (c.email ?? '').toLowerCase().includes(q);
    });
  });
  visible = computed(() => this.filtered().slice(0, this.limit()));
  selectableFiltered = computed(() => this.filtered().filter(this.selectable));
  allFilteredSelected = computed(() => {
    const list = this.selectableFiltered();
    const sel = this.selected();
    return list.length > 0 && list.every((c) => sel.has(c.id));
  });
  count = computed(() => this.selected().size);
  ngOnInit() {
    this.contactService.getAll().subscribe({
      next: (list) => { this.contacts.set(list); this.loadingContacts.set(false); },
      error: () => {
        this.contactsError.set('Impossible de charger vos contacts. Vous pourrez en ajouter après la création du groupe.');
        this.loadingContacts.set(false);
      },
    });
  }
  onQuery(value: string) { this.query.set(value); this.limit.set(PAGE); }
  setFilter(f: Filter) { this.filter.set(f); this.limit.set(PAGE); }
  more() { this.limit.update((n) => n + PAGE); }
  toggle(c: ContactModel) {
    if (!this.selectable(c)) return;
    const next = new Set(this.selected());
    next.has(c.id) ? next.delete(c.id) : next.add(c.id);
    this.selected.set(next);
  }
  /** Coche / décoche TOUS les contacts de la liste filtrée (pas seulement ceux affichés). */
  toggleAllFiltered() {
    const next = new Set(this.selected());
    const all = this.allFilteredSelected();
    for (const c of this.selectableFiltered()) all ? next.delete(c.id) : next.add(c.id);
    this.selected.set(next);
  }
  clearSelection() { this.selected.set(new Set()); }
  initial(c: ContactModel) { return (c.name?.trim()[0] ?? '?').toUpperCase(); }
  save() {
    const name = this.form.name.trim();
    if (!name) { this.error.set('Le nom du groupe est requis'); return; }
    this.saving.set(true);
    this.error.set('');
    const contactIds = [...this.selected()];
    this.groupService.create({
      name,
      description: this.form.description.trim() || undefined,
      contactIds: contactIds.length ? contactIds : undefined,
    }).subscribe({
      next: (group) => {
        const added = group.contactsAdded ?? 0;
        const skipped = group.contactsSkipped ?? 0;
        this.toast.success(
          added ? `Groupe créé avec ${added} contact${added > 1 ? 's' : ''}` + (skipped ? ` (${skipped} ignoré${skipped > 1 ? 's' : ''})` : '') : 'Groupe créé avec succès',
        );
        this.router.navigate(['/groups', group.id]);
      },
      error: (err) => {
        const m = err.error?.message;
        this.error.set((Array.isArray(m) ? m.join(' · ') : m) || 'Erreur lors de la création');
        this.saving.set(false);
      },
    });
  }
  cancel() {
    this.router.navigate(['/groups']);
  }
}