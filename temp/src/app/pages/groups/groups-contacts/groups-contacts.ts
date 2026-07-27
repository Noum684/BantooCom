import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { GroupService, Group } from '../../../core/services/group';
import { ContactService, ContactModel } from '../../../core/services/contact';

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
  search = signal('');
  adding = signal(false);
  error = signal('');

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private groupService: GroupService,
    private contactService: ContactService,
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

  /** Contacts du groupe (extraits depuis groupContactEntities) */
  get memberContacts(): ContactModel[] {
    const g = this.group();
    if (!g?.groupContactEntities) return [];
    return g.groupContactEntities.map((gc: any) => gc.contact).filter(Boolean);
  }

  get memberIds(): Set<string> {
    return new Set(this.memberContacts.map(c => c.id));
  }

  /** Contacts pas encore dans le groupe, filtrés par recherche */
  get availableContacts(): ContactModel[] {
    const ids = this.memberIds;
    const q = this.search().toLowerCase();
    return this.allContacts()
      .filter(c => !ids.has(c.id))
      .filter(c => !q || c.name?.toLowerCase().includes(q) || c.phone?.includes(q));
  }

  addContact(contact: ContactModel) {
    const g = this.group();
    if (!g) return;
    this.adding.set(true);
    this.groupService.addContact(g.id, contact.id).subscribe({
      next: () => { this.adding.set(false); this.loadGroup(g.id); },
      error: (err) => { this.error.set(err.error?.message || 'Erreur'); this.adding.set(false); },
    });
  }

  removeContact(contact: ContactModel) {
    const g = this.group();
    if (!g || !confirm(`Retirer ${contact.name} du groupe ?`)) return;
    this.groupService.removeContact(g.id, contact.id).subscribe(() => this.loadGroup(g.id));
  }
}
