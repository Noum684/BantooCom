import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { GroupService, Group } from '../../../core/services/group';
import { ContactService, ContactModel } from '../../../core/services/contact';
import { ConfirmService } from '../../../core/services/confirm';
import { ToastService } from '../../../core/services/toast';

@Component({
  selector: 'app-groups-contacts',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './groups-contacts.html',
  styleUrl: './groups-contacts.css',
})
export class GroupsContacts implements OnInit {
  group = signal<Group | null>(null);
  allContacts = signal<ContactModel[]>([]);
  loading = signal(true);
  showAddModal = signal(false);
  search = signal('');
  searchAdd = signal('');
  selectedIds = signal<Set<string>>(new Set());
  adding = signal(false);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private groupService: GroupService,
    private contactService: ContactService,
    private confirm: ConfirmService,
    private toast: ToastService,
  ) { }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.loadGroup(id);
    this.contactService.getAll().subscribe(c => this.allContacts.set(c));
  }

  loadGroup(id: string) {
    this.loading.set(true);
    this.groupService.getOne(id).subscribe({
      next: (g) => { this.group.set(g); this.loading.set(false); },
      error: () => this.router.navigate(['/groups']),
    });
  }

  get groupContacts(): ContactModel[] {
    return (this.group()?.groupContactEntities || [])
      .map(gc => gc.contact as ContactModel)
      .filter(Boolean);
  }

  filteredGroupContacts = computed(() => {
    const q = this.search().toLowerCase();
    if (!q) return this.groupContacts;
    return this.groupContacts.filter(c =>
      c.name?.toLowerCase().includes(q) || c.phone?.includes(q)
    );
  });

  contactsToAdd = computed(() => {
    const inGroup = new Set(this.groupContacts.map(c => c.id));
    const q = this.searchAdd().toLowerCase();
    return this.allContacts().filter(c => {
      if (inGroup.has(c.id)) return false;
      if (!q) return true;
      return c.name?.toLowerCase().includes(q) || c.phone?.includes(q);
    });
  });

  toggleSelect(id: string) {
    this.selectedIds.update(set => {
      const next = new Set(set);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  isSelected(id: string): boolean { return this.selectedIds().has(id); }

  get allSelected(): boolean {
    return this.contactsToAdd().length > 0 && this.selectedIds().size === this.contactsToAdd().length;
  }

  toggleAll() {
    if (this.allSelected) this.selectedIds.set(new Set());
    else this.selectedIds.set(new Set(this.contactsToAdd().map(c => c.id)));
  }

  openAddModal() { this.selectedIds.set(new Set()); this.searchAdd.set(''); this.showAddModal.set(true); }

  addSelected() {
    const ids = Array.from(this.selectedIds());
    if (!ids.length) return;
    this.adding.set(true);
    this.groupService.addContacts(this.group()!.id, ids).subscribe({
      next: (res) => {
        this.toast.success(`${res.added} contact(s) ajouté(s)`);
        this.showAddModal.set(false);
        this.adding.set(false);
        this.loadGroup(this.group()!.id);
      },
      error: () => { this.toast.error('Erreur lors de l\'ajout'); this.adding.set(false); },
    });
  }

  async removeContact(c: ContactModel) {
    const ok = await this.confirm.confirm({
      title: 'Retirer le contact',
      message: `Retirer ${c.name} du groupe "${this.group()?.name}" ?`,
      confirmText: 'Retirer', danger: true,
    });
    if (!ok) return;
    this.groupService.removeContact(this.group()!.id, c.id).subscribe({
      next: () => { this.toast.success('Contact retiré'); this.loadGroup(this.group()!.id); },
      error: () => this.toast.error('Erreur'),
    });
  }

  initials(name: string): string { return name?.charAt(0)?.toUpperCase() || '?'; }
}
