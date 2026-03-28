import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Policy } from '../../core/models';

@Component({
  selector: 'app-policy-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="policy-card" [class]="'policy-card--' + policy.status">
      <div class="card-header">
        <div class="card-icon">{{ getTypeIcon() }}</div>
        <span class="status-badge status-{{ policy.status }}">{{ getStatusLabel() }}</span>
      </div>
      <h3 class="card-title">{{ productName }}</h3>
      <p class="policy-number">{{ policy.policyNumber }}</p>

      <div class="card-stats">
        <div class="card-stat">
          <span class="stat-label">ทุนประกัน</span>
          <span class="stat-value">{{ policy.coverage | number }} ฿</span>
        </div>
        <div class="card-stat">
          <span class="stat-label">เบี้ยประกัน/ปี</span>
          <span class="stat-value">{{ policy.premium | number }} ฿</span>
        </div>
      </div>

      <div class="card-dates">
        <span>{{ policy.startDate }}</span>
        <span class="date-separator">→</span>
        <span>{{ policy.endDate }}</span>
      </div>

      <a [routerLink]="['/policy', policy.id]" class="btn-outline btn-sm btn-full card-action">
        ดูรายละเอียด
      </a>
    </div>
  `,
  styles: [`
    .policy-card {
      border: 1.5px solid #e0e0e0;
      border-radius: 12px;
      padding: 1.25rem;
      background: #fff;
      transition: box-shadow 0.2s, transform 0.2s;
      cursor: pointer;

      &:hover {
        box-shadow: 0 4px 16px rgba(0,0,0,0.1);
        transform: translateY(-2px);
      }

      &--active { border-top: 3px solid #2e7d32; }
      &--pending { border-top: 3px solid #f57c00; }
      &--expired { border-top: 3px solid #b0b0b0; }
      &--cancelled { border-top: 3px solid #c62828; }
    }

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0.75rem;
    }

    .card-icon { font-size: 1.5rem; }

    .card-title {
      font-size: 0.95rem;
      font-weight: 700;
      color: #1a1a2e;
      margin: 0 0 0.25rem;
    }

    .policy-number {
      font-size: 0.75rem;
      color: #888;
      margin: 0 0 1rem;
      font-family: monospace;
    }

    .card-stats {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.75rem;
    }

    .card-stat {
      display: flex;
      flex-direction: column;
      .stat-label { font-size: 0.7rem; color: #888; }
      .stat-value { font-size: 0.9rem; font-weight: 600; color: #0f3460; }
    }

    .card-dates {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.75rem;
      color: #888;
      margin-bottom: 1rem;

      .date-separator { color: #ccc; }
    }

    .card-action { text-align: center; display: block; }
  `],
})
export class PolicyCardComponent {
  @Input({ required: true }) policy!: Policy;
  @Input() productName = 'กรมธรรม์';
  @Output() viewDetail = new EventEmitter<Policy>();

  getStatusLabel(): string {
    const map: Record<string, string> = {
      active: 'ใช้งาน', pending: 'รอดำเนินการ', expired: 'หมดอายุ', cancelled: 'ยกเลิก',
    };
    return map[this.policy.status] ?? this.policy.status;
  }

  getTypeIcon(): string {
    // Will be resolved from product type in real app
    return '🛡️';
  }

  onViewDetail(): void {
    this.viewDetail.emit(this.policy);
  }
}
