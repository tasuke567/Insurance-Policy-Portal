import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subject, takeUntil, switchMap, forkJoin } from 'rxjs';
import { PolicyService } from '../../core/services/policy.service';
import { ToastService } from '../../core/services/toast.service';
import { Policy, Product } from '../../core/models';

@Component({
  selector: 'app-policy-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './policy-detail.component.html',
  styleUrl: './policy-detail.component.scss',
})
export class PolicyDetailComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private policyService = inject(PolicyService);
  private toastService = inject(ToastService);
  private destroy$ = new Subject<void>();

  policy = signal<Policy | null>(null);
  product = signal<Product | null>(null);
  isLoading = signal(true);

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        takeUntil(this.destroy$),
        switchMap((params) => {
          const id = Number(params.get('id'));
          return forkJoin({
            policy: this.policyService.getPolicyById(id),
            products: this.policyService.getProducts(),
          });
        })
      )
      .subscribe({
        next: ({ policy, products }) => {
          this.policy.set(policy);
          this.product.set(products.find((p) => p.id === policy.productId) ?? null);
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
          this.toastService.error('ไม่พบข้อมูลกรมธรรม์');
          this.router.navigate(['/dashboard']);
        },
      });
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      active: 'ใช้งาน',
      pending: 'รอดำเนินการ',
      expired: 'หมดอายุ',
      cancelled: 'ยกเลิก',
    };
    return map[status] ?? status;
  }

  goBack(): void {
    this.router.navigate(['/dashboard']);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
