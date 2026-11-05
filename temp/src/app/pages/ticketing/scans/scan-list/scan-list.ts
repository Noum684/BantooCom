import { Component, ElementRef, OnDestroy, OnInit, inject, signal, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { EventService, TicketEvent } from '../../../../core/services/event';
import { ScanLog, ScanResponse, TicketService } from '../../../../core/services/ticket';
import { SectionTabs } from '../../../../shared/components/section-tabs/section-tabs';
import { SCAN_RESULT, apiError, isNoCompany } from '../../../../shared/utils/format';
import { TICKETING_TABS } from '../../../../shared/utils/tabs';

/**
 * Contrôle d'accès : un lecteur code-barres / QR « clavier » saisit le code puis Entrée,
 * ou l'opérateur tape le code à la main.
 */
@Component({
  selector: 'app-scan-list',
  imports: [CommonModule, FormsModule, RouterModule, SectionTabs],
  templateUrl: './scan-list.html',
  styleUrls: ['../../../../shared/styles/data-pages.css', './scan-list.css'],
})
export class ScanList implements OnInit, OnDestroy {
  private svc = inject(TicketService);
  private events = inject(EventService);
  private route = inject(ActivatedRoute);

  tabs = TICKETING_TABS;
  SCAN = SCAN_RESULT;
  codeInput = viewChild<ElementRef<HTMLInputElement>>('codeInput');
  video = viewChild<ElementRef<HTMLVideoElement>>('video');

  // ── Scan par caméra (BarcodeDetector : Chrome / Edge / Android ; nécessite HTTPS ou localhost) ──
  cameraSupported = typeof (window as any).BarcodeDetector !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
  cameraOn = signal(false);
  cameraError = signal('');
  private stream?: MediaStream;
  private detector: any;
  private camTimer?: ReturnType<typeof setTimeout>;
  private lastCode = '';
  private lastAt = 0;

  eventOptions = signal<TicketEvent[]>([]);
  history = signal<ScanLog[]>([]);
  last = signal<ScanResponse | null>(null);
  busy = signal(false);
  error = signal('');
  noCompany = signal(false);

  code = '';
  eventId = '';
  resultFilter = '';

  ngOnInit() {
    this.eventId = this.route.snapshot.queryParamMap.get('eventId') ?? '';
    this.events.list().subscribe({ next: (l) => this.eventOptions.set(l), error: () => {} });
    this.loadHistory();
  }

  loadHistory() {
    this.svc.scans({ eventId: this.eventId, result: this.resultFilter, limit: 30 }).subscribe({
      next: (l) => this.history.set(l),
      error: (err) => { this.noCompany.set(isNoCompany(err)); this.error.set(apiError(err)); },
    });
  }

  submit() {
    const c = this.code.trim();
    if (!c || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.svc.scan(c, this.eventId || undefined).subscribe({
      next: (res) => {
        this.last.set(res);
        this.code = '';
        this.busy.set(false);
        this.loadHistory();
        this.refocus();
      },
      error: (err) => { this.error.set(apiError(err, 'Scan impossible')); this.busy.set(false); this.refocus(); },
    });
  }

  async startCamera() {
    this.cameraError.set('');
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      this.cameraOn.set(true);
      setTimeout(async () => {
        const el = this.video()?.nativeElement;
        if (!el) return;
        el.srcObject = this.stream!;
        await el.play();
        this.detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
        this.camLoop();
      }, 0);
    } catch {
      this.cameraError.set("Impossible d'accéder à la caméra (autorisation refusée, ou page non sécurisée).");
      this.stopCamera();
    }
  }

  /** Analyse l'image ~4 fois par seconde (suffisant, et léger pour les petits ordinateurs). */
  private camLoop() {
    if (!this.cameraOn()) return;
    const el = this.video()?.nativeElement;
    const next = () => { if (this.cameraOn()) this.camTimer = setTimeout(() => this.camLoop(), 250); };
    if (!el || el.readyState < 2) return next();
    this.detector.detect(el).then((found: { rawValue: string }[]) => {
      const value = found?.[0]?.rawValue?.trim();
      // Le même QR reste devant la caméra : on ne le revalide pas avant 3 s.
      if (value && (value !== this.lastCode || Date.now() - this.lastAt > 3000)) {
        this.lastCode = value;
        this.lastAt = Date.now();
        this.code = value;
        this.submit();
      }
    }).catch(() => {}).finally(next);
  }

  stopCamera() {
    clearTimeout(this.camTimer);
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = undefined;
    this.cameraOn.set(false);
  }

  ngOnDestroy() {
    this.stopCamera();
  }

  private refocus() {
    setTimeout(() => this.codeInput()?.nativeElement.focus(), 0);
  }
}
