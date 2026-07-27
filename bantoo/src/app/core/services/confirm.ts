import { Injectable, signal } from '@angular/core';

export interface ConfirmOptions {
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    danger?: boolean;
}

@Injectable({ providedIn: 'root' })
export class ConfirmService {
    visible = signal(false);
    options = signal<ConfirmOptions>({ title: '', message: '' });
    private resolveFn?: (val: boolean) => void;

    confirm(opts: ConfirmOptions): Promise<boolean> {
        this.options.set(opts);
        this.visible.set(true);
        return new Promise(resolve => {
            this.resolveFn = resolve;
        });
    }

    accept() { this.visible.set(false); this.resolveFn?.(true); }
    cancel() { this.visible.set(false); this.resolveFn?.(false); }
}
