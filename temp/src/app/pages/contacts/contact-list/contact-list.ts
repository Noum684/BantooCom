import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ContactService, ContactModel } from '../../../core/services/contact';
import { RouterModule } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { TranslatePipe } from '../../../core/i18n/translate-pipe';

@Component({
  selector: 'app-contact-list',
  imports: [CommonModule, FormsModule, RouterModule, TranslatePipe],
  templateUrl: './contact-list.html',
  styleUrl: './contact-list.css',
})
export class ContactList implements OnInit {
  contacts = signal<ContactModel[]>([]);
  loading = signal(true);
  showModal = signal(false);
  showImportModal = signal(false);
  editingContact = signal<ContactModel | null>(null);
  search = signal('');
  importing = signal(false);
  importError = signal('');
  importResult = signal<{ created: number; skipped: number; total: number } | null>(null);
  importPreview = signal<Partial<ContactModel>[]>([]);

  form = { name: '', phone: '', email: '' };
  saving = signal(false);
  error = signal('');

  constructor(
    private contactService: ContactService,
  ) { }

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.contactService.getAll().subscribe({
      next: (data) => { this.contacts.set(data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  get filtered(): ContactModel[] {
    const q = this.search().toLowerCase();
    if (!q) return this.contacts();
    return this.contacts().filter(c =>
      (c.name ?? '').toLowerCase().includes(q) ||
      (c.phone ?? '').includes(q) ||
      (c.email ?? '').toLowerCase().includes(q)
    );
  }

  openCreate() {
    this.form = {
      name: '',
      phone: '',
      email: ''
    };
    this.editingContact.set(null);
    this.showModal.set(true);
    this.error.set('');
  }

  openEdit(c: ContactModel) {
    this.form = {
      name: c.name,
      phone: c.phone,
      email: c.email
    };
    this.editingContact.set(c);
    this.error.set('');
    this.showModal.set(true);

  }

  save() {
    if (!this.form.name || !this.form.phone) {
      this.error.set('Nom et téléphone requis');
      return;
    };
    this.saving.set(true);
    const editing = this.editingContact();
    const obs = editing
      ? this.contactService.update(editing.id, this.form)
      : this.contactService.create(this.form);

    obs.subscribe({
      next: () => {
        this.showModal.set(false);
        this.saving.set(false);
        this.load();
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Erreur');
        this.saving.set(false);
      },
    });
  }

  delete(c: ContactModel) {
    if (!confirm(`Supprimer ${c.name} ?`)) return;
    this.contactService.delete(c.id).subscribe(() => this.load());
  }

  closeModal() {
    this.showModal.set(false);
    this.error.set('');
  }

  openImport() {
    this.importPreview.set([]);
    this.importError.set('');
    this.importResult.set(null);
    this.showImportModal.set(true);
  }
  // Gérer la sélection d'un fichier pour l'import de contacts, avec validation du type et parsing du contenu (CSV/TXT ou Excel) pour prévisualisation avant importation
  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!['csv', 'txt', 'xlsx', 'xls'].includes(ext || '')) {
      this.importError.set('Fichier CSV, TXT, XLSX ou XLS requis');
      return;
    }
    this.importError.set('');
    this.importResult.set(null);
    const reader = new FileReader();

    if (ext === 'xlsx' || ext === 'xls') {
      reader.onload = (e) => this.parseExcel(e.target?.result as ArrayBuffer);
      reader.readAsArrayBuffer(file);
    } else {
      reader.onload = (e) => this.parseCsvTxt(e.target?.result as string);
      reader.readAsText(file, 'UTF-8');
    }
  }
  private parseCsvTxt(content: string) {
    const lines = content.split(/\r?\n/).filter(l => l.trim());
    if (lines.length === 0) { this.importError.set('Fichier vide'); return; }
    // Détecter le séparateur : ; ou tab ou , et les en-têtes possibles pour nom, téléphone, email
    const sep = lines[0].includes(';') ? ';' : lines[0].includes('\t') ? '\t' : ',';
    const headers = lines[0].split(sep).map(h => h.trim().toLowerCase().replace(/"/g, ''));
    const nameIdx = this.findIdx(headers, ['nom', 'name', 'prenom', 'prénom', 'full_name']);
    const phoneIdx = this.findIdx(headers, ['telephone', 'téléphone', 'phone', 'mobile', 'tel', 'numéro', 'numero']);
    const emailIdx = this.findIdx(headers, ['email', 'mail', 'e-mail', 'courriel']);

    const hasHeader = nameIdx >= 0 || phoneIdx >= 0;
    const startLine = hasHeader ? 1 : 0;

    const contacts: Partial<ContactModel>[] = [];
    for (let i = startLine; i < Math.min(lines.length, 200); i++) {
      const cols = lines[i].split(sep).map(c => c.trim().replace(/"/g, ''));
      if (cols.every(c => !c)) continue;
      contacts.push({
        name: hasHeader ? cols[nameIdx] || '' : cols[0] || '',
        phone: hasHeader ? cols[phoneIdx] || '' : cols[1] || '',
        email: hasHeader ? cols[emailIdx] || '' : cols[2] || '',
      });
    }
    this.importPreview.set(contacts.filter(c => c.name || c.phone));
  }

  private parseExcel(buffer: ArrayBuffer) {
    // Importer dynamiquement xlsx pour ne pas alourdir le bundle principal
    import('xlsx').then(XLSX => {
      const wb = XLSX.read(buffer, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows: any[] = XLSX.utils.sheet_to_json(ws, { defval: '' });
      const contacts: Partial<ContactModel>[] = rows.slice(0, 200).map(row => {
        const keys = Object.keys(row).map(k => k.toLowerCase());
        const get = (aliases: string[]) => {
          const k = Object.keys(row).find(k => aliases.includes(k.toLowerCase()));
          return k ? String(row[k]).trim() : '';
        };
        return {
          name: get(['nom', 'name', 'prénom', 'prenom', 'full_name']),
          phone: get(['téléphone', 'telephone', 'phone', 'mobile', 'tel', 'numéro', 'numero']),
          email: get(['email', 'mail', 'e-mail', 'courriel']),
        };
      });
      this.importPreview.set(contacts.filter(c => c.name || c.phone));
    }).catch(() => {
      this.importError.set('Impossible de lire le fichier Excel. Essayez en CSV.');
    });
  }

  private findIdx(headers: string[], aliases: string[]): number {
    return headers.findIndex(h => aliases.includes(h));
  }

  async confirmImport() {
    const contacts = this.importPreview().filter(c => c.phone);

    if (!contacts.length) {
      this.importError.set('Aucun contact valide');
      return;
    }

    this.importing.set(true);

    let success = 0;
    let failed = 0;

    for (const contact of contacts) {
      try {
        await firstValueFrom(
          this.contactService.create(contact as ContactModel)
        );

        success++;
      } catch {
        failed++;
      }
    }

    this.importing.set(false);

    this.load();

    alert(
      `${success} contact(s) importé(s)\n${failed} échec(s)`
    );

    this.closeImport();
  }
  exportContacts() {
    import('xlsx').then(XLSX => {

      const ws = XLSX.utils.json_to_sheet(this.contacts());
      const wb = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(wb, ws, 'Contacts');

      XLSX.writeFile(wb, 'contacts.xlsx');
    });
  }
  closeImport() {
    this.showImportModal.set(false);
    this.importError.set('');
    this.importPreview.set([]);
    this.importResult.set(null);
  }
}
