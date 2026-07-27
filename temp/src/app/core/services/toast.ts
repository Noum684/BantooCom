import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
    id: number;
    type: ToastType;
    message: string;
    duration?: number;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
    toasts = signal<Toast[]>([]);
    private counter = 0;

    show(message: string, type: ToastType = 'info', duration = 3500) {
        const id = ++this.counter;
        this.toasts.update(list => [...list, { id, type, message, duration }]);
        setTimeout(() => this.remove(id), duration);
    }

    success(msg: string) { this.show(msg, 'success'); }
    error(msg: string) { this.show(msg, 'error', 5000); }
    warning(msg: string) { this.show(msg, 'warning'); }
    info(msg: string) { this.show(msg, 'info'); }

    remove(id: number) {
        this.toasts.update(list => list.filter(t => t.id !== id));
    }
}
