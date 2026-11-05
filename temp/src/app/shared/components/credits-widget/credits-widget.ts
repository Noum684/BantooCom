import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {  RouterModule } from '@angular/router';
import { BillingService } from '../../../core/services/billing';

@Component({
  selector: 'app-credits-widget',
  imports: [CommonModule, RouterModule],
  templateUrl: './credits-widget.html',
  styleUrl: './credits-widget.css',
})
export class CreditsWidget implements OnInit {
  private billingService = inject(BillingService);

  smsCredits = signal(0);
  waCredits = signal(0);
  plan = signal('free');
  loading = signal(true);
  open = signal(false);

  ngOnInit() {
    this.billingService.getInfo().subscribe({
      next: (info) => {
        this.smsCredits.set(info.smsCredits);
        this.waCredits.set(info.whatsappCredits);
        this.plan.set(info.plan);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  get smsLow(): boolean {
    return this.smsCredits() < 50 && this.smsCredits() >= 0;
  }
  get waLow(): boolean {
    return this.waCredits() < 20 && this.waCredits() >= 0;
  }
  get hasAlert(): boolean {
    return this.smsLow || this.waLow;
  }
  toggleOpen() {
    this.open.update(v => !v);
  }
  format(n: number): string {
    return n >= 999999 ? '∞' : n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
  }
}
