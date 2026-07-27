import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ContactService, ContactModel } from '../../../core/services/contact';

@Component({
  selector: 'app-contact-import',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './contact-import.html',
  styleUrl: './contact-import.css',
})
export class ContactImport {
  step = signal<'upload' | 'preview' | 'importing' | 'done'>('upload');
  dragOver = signal(false);
  fileName = signal('');
  error = signal('');
  preview = signal<Partial<ContactModel>[]>([]);
  importResult = signal<{ created: number; skipped: number; total: number } | null>(null);
  progress = signal(0);

  constructor(private contactService: ContactService, private router: Router) { }

  onDragOver(e: DragEvent) { e.preventDefault(); this.dragOver.set(true); }
  onDragLeave() { this.dragOver.set(false); }

  onDrop(e: DragEvent) {
    e.preventDefault();
    this.dragOver.set(false);
    const file = e.dataTransfer?.files[0];
    if (file) this.processFile(file);
  }

  onFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) this.processFile(file);
  }

  processFile(file: File) {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!['csv', 'txt', 'xlsx', 'xls'].includes(ext || '')) {
      this.error.set('Format non supporté. Utilisez CSV, TXT ou Excel (.xlsx, .xls)');
      return;
    }
    this.error.set('');
    this.fileName.set(file.name);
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
    if (!lines.length) { this.error.set('Fichier vide'); return; }
    const sep = lines[0].includes(';') ? ';' : lines[0].includes('\t') ? '\t' : ',';
    const headers = lines[0].split(sep).map(h => h.trim().toLowerCase().replace(/"/g, ''));
    const nameIdx = this.findIdx(headers, ['nom', 'name', 'prenom', 'prénom', 'full_name']);
    const phoneIdx = this.findIdx(headers, ['telephone', 'téléphone', 'phone', 'mobile', 'tel', 'numéro', 'numero']);
    const emailIdx = this.findIdx(headers, ['email', 'mail', 'e-mail', 'courriel']);
    const hasHeader = nameIdx >= 0 || phoneIdx >= 0;
    const start = hasHeader ? 1 : 0;
    const contacts: Partial<ContactModel>[] = [];
    for (let i = start; i < Math.min(lines.length, 500); i++) {
      const cols = lines[i].split(sep).map(c => c.trim().replace(/"/g, ''));
      if (cols.every(c => !c)) continue;
      contacts.push({
        name: hasHeader ? cols[nameIdx] || '' : cols[0] || '',
        phone: hasHeader ? cols[phoneIdx] || '' : cols[1] || '',
        email: hasHeader ? cols[emailIdx] || '' : cols[2] || '',
      });
    }
    this.preview.set(contacts.filter(c => c.name || c.phone));
    this.step.set('preview');
  }

  private parseExcel(buffer: ArrayBuffer) {
    import('xlsx').then(XLSX => {
      const wb = XLSX.read(buffer, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows: any[] = XLSX.utils.sheet_to_json(ws, { defval: '' });
      const get = (row: any, aliases: string[]) => {
        const k = Object.keys(row).find(k => aliases.includes(k.toLowerCase()));
        return k ? String(row[k]).trim() : '';
      };
      const contacts: Partial<ContactModel>[] = rows.slice(0, 500).map(row => ({
        name: get(row, ['nom', 'name', 'prénom', 'prenom', 'full_name']),
        phone: get(row, ['téléphone', 'telephone', 'phone', 'mobile', 'tel', 'numéro', 'numero']),
        email: get(row, ['email', 'mail', 'e-mail', 'courriel']),
      }));
      this.preview.set(contacts.filter(c => c.name || c.phone));
      this.step.set('preview');
    }).catch(() => this.error.set('Impossible de lire le fichier Excel. Essayez en CSV.'));
  }

  private findIdx(headers: string[], aliases: string[]): number {
    return headers.findIndex(h => aliases.includes(h));
  }

  get validContacts() {
    return this.preview().filter(c => c.phone);
  }
  get invalidContacts() {
    return this.preview().filter(c => !c.phone);
  }

  async confirmImport() {
    const contacts = this.validContacts;
    if (!contacts.length) { this.error.set('Aucun contact valide (téléphone requis)'); return; }
    this.step.set('importing');
    this.progress.set(0);

    this.contactService.createBulk(contacts).subscribe({
      next: (res) => {
        this.importResult.set(res);
        this.progress.set(100);
        this.step.set('done');
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Erreur lors de l\'import');
        this.step.set('preview');
      },
    });
  }

  reset() {
    this.step.set('upload'); this.preview.set([]); 
    this.fileName.set(''); 
    this.error.set(''); this.importResult.set(null);
  }
  goToContacts() {
    this.router.navigate(['/contacts']);
  }
}
