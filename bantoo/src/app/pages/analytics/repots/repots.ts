import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {  RouterModule } from '@angular/router';
import * as XLSX from 'xlsx';
import { CampagnService } from '../../../core/services/campagn';
import { MessageService } from '../../../core/services/message';
import { ContactService } from '../../../core/services/contact';
import { ToastService } from '../../../core/services/toast';

type ReportType = 'messages' | 'campagns' | 'contacts';

@Component({
  selector: 'app-repots',
  imports: [CommonModule, RouterModule],
  templateUrl: './repots.html',
  styleUrl: './repots.css',
})
export class Repots {
  private campagnService = inject(CampagnService);
  private messageService = inject(MessageService);
  private contactService = inject(ContactService);
  private toast = inject(ToastService);

  generating = signal<ReportType | null>(null);

  reports: { type: ReportType; icon: string; title: string; desc: string }[] = [
    { type: 'messages', icon: 'sms', title: 'Rapport des messages', desc: 'Historique complet de tous vos messages envoyés (statut, canal, fournisseur, date).' },
    { type: 'campagns', icon: 'campaign', title: 'Rapport des campagnes', desc: 'Liste de toutes vos campagnes avec leur statut et leur type.' },
    { type: 'contacts', icon: 'contacts', title: 'Rapport des contacts', desc: 'Export de votre carnet de contacts complet.' },
  ];

  generate(type: ReportType) {
    this.generating.set(type);

    const done = (rows: any[], filename: string) => {
      if (rows.length === 0) {
        this.toast.error('Aucune donnée à exporter pour ce rapport');
        this.generating.set(null);
        return;
      }
      const sheet = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, sheet, 'Données');
      XLSX.writeFile(wb, `${filename}-${new Date().toISOString().slice(0, 10)}.xlsx`);
      this.toast.success('Rapport téléchargé avec succès');
      this.generating.set(null);
    };

    if (type === 'messages') {
      this.messageService.getAll().subscribe({
        next: (messages) => done(messages.map((m: any) => ({
          Téléphone: m.phone,
          Contenu: m.content,
          Statut: m.status,
          Fournisseur: m.provider?.name || m.provider || '',
          Campagne: m.campagn?.name || '',
          Date: m.createdAt ? new Date(m.createdAt).toLocaleString('fr-FR') : '',
        })), 'rapport-messages'),
        error: () => { this.toast.error('Erreur lors de la génération'); this.generating.set(null); },
      });
    } else if (type === 'campagns') {
      this.campagnService.getAll().subscribe({
        next: (campagns) => done(campagns.map((c: any) => ({
          Nom: c.name,
          Canal: c.type,
          Statut: c.status,
          Groupe: c.group?.name || '',
          'Programmée le': c.scheduledAt ? new Date(c.scheduledAt).toLocaleString('fr-FR') : '',
          'Créée le': c.createdAt ? new Date(c.createdAt).toLocaleString('fr-FR') : '',
        })), 'rapport-campagnes'),
        error: () => { this.toast.error('Erreur lors de la génération'); this.generating.set(null); },
      });
    } else {
      this.contactService.getAll().subscribe({
        next: (contacts: any) => done((Array.isArray(contacts) ? contacts : contacts.data || []).map((c: any) => ({
          Nom: c.name || c.fullName || '',
          Téléphone: c.phone,
          Email: c.email || '',
          Groupe: c.group?.name || '',
        })), 'rapport-contacts'),
        error: () => { this.toast.error('Erreur lors de la génération'); this.generating.set(null); },
      });
    }
  }
}
