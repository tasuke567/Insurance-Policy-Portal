import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil, forkJoin } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { PolicyService } from '../../core/services/policy.service';
import { ToastService } from '../../core/services/toast.service';
import { Policy, Product } from '../../core/models';
import { PolicyCardComponent } from '../../shared/components/policy-card.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, PolicyCardComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit, OnDestroy {
  private authService = inject(AuthService);
  private policyService = inject(PolicyService);
  private toastService = inject(ToastService);
  private destroy$ = new Subject<void>();

  // Signals for reactive state management
  currentUser = this.authService.currentUser;
  policies = this.policyService.policies;
  products = this.policyService.products;

  isLoading = signal(false);
  selectedFilter = signal<string>('all');

  // Computed values derived from signals
  filteredPolicies = computed(() => {
    const filter = this.selectedFilter();
    const list = this.policies();
    if (filter === 'all') return list;
    return list.filter((p) => p.status === filter);
  });

  activePoliciesCount = computed(() =>
    this.policies().filter((p) => p.status === 'active').length
  );

  totalCoverage = computed(() =>
    this.policies()
      .filter((p) => p.status === 'active')
      .reduce((sum, p) => sum + p.coverage, 0)
  );

  totalPremium = computed(() =>
    this.policies()
      .filter((p) => p.status === 'active')
      .reduce((sum, p) => sum + p.premium, 0)
  );

  ngOnInit(): void {
    this.loadData();
  }

  private loadData(): void {
    const userId = this.currentUser()?.id;
    if (!userId) return;

    this.isLoading.set(true);
    forkJoin({
      policies: this.policyService.getPoliciesByUser(userId),
      products: this.policyService.getProducts(),
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => this.isLoading.set(false),
        error: () => {
          this.isLoading.set(false);
          this.toastService.error('ไม่สามารถโหลดข้อมูลได้');
        },
      });
  }

  setFilter(status: string): void {
    this.selectedFilter.set(status);
  }

  onPolicySelected(policy: Policy): void {
    // Navigation is handled by the policy-card component via routerLink
  }

  getProductName(productId: number): string {
    return this.products().find((p) => p.id === productId)?.name ?? 'ไม่ระบุ';
  }

  logout(): void {
    this.authService.logout();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
