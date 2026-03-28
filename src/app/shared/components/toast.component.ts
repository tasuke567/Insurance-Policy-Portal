import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast toast--{{ toast.type }}" (click)="toastService.dismiss(toast.id)">
          <span class="toast-icon">{{ getIcon(toast.type) }}</span>
          <span class="toast-message">{{ toast.message }}</span>
          <button class="toast-close" (click)="toastService.dismiss(toast.id)">✕</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 1rem;
      right: 1rem;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      max-width: 360px;
    }

    .toast {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.85rem 1rem;
      border-radius: 10px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.15);
      cursor: pointer;
      animation: slideIn 0.3s ease;
      color: #fff;
      font-size: 0.88rem;

      &--success { background: #2e7d32; }
      &--error   { background: #c62828; }
      &--warning { background: #f57c00; }
      &--info    { background: #0f3460; }
    }

    .toast-icon { font-size: 1rem; flex-shrink: 0; }
    .toast-message { flex: 1; }
    .toast-close {
      background: none;
      border: none;
      color: rgba(255,255,255,0.7);
      cursor: pointer;
      font-size: 0.8rem;
      padding: 0;
      flex-shrink: 0;

      &:hover { color: #fff; }
    }

    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to   { transform: translateX(0);    opacity: 1; }
    }
  `],
})
export class ToastComponent {
  toastService = inject(ToastService);

  getIcon(type: string): string {
    const map: Record<string, string> = {
      success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️',
    };
    return map[type] ?? 'ℹ️';
  }
}
