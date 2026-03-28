import { Component, inject, signal, computed, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { PolicyService } from '../../core/services/policy.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { PolicyApplication, Product } from '../../core/models';

type Step = 1 | 2 | 3;

@Component({
  selector: 'app-apply-policy',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './apply-policy.component.html',
  styleUrl: './apply-policy.component.scss',
})
export class ApplyPolicyComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private policyService = inject(PolicyService);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private destroy$ = new Subject<void>();

  currentStep = signal<Step>(1);
  isSubmitting = signal(false);
  products = this.policyService.products;

  readonly steps = [
    { step: 1, label: 'ข้อมูลส่วนตัว' },
    { step: 2, label: 'เลือกแผน' },
    { step: 3, label: 'ยืนยัน' },
  ];

  // Step 1: Personal Info
  personalForm = this.fb.group({
    firstName:    ['สมชาย', [Validators.required, Validators.minLength(2)]],
    lastName:     ['ใจดี',   [Validators.required, Validators.minLength(2)]],
    birthDate:    ['1990-01-01', [Validators.required]],
    idCardNumber: ['1234567890123', [Validators.required, Validators.pattern(/^\d{13}$/)]],
    phone:        ['0812345678',   [Validators.required, Validators.pattern(/^0\d{9}$/)]],
    address:      ['123 ถ.สุขุมวิท กรุงเทพ', [Validators.required, Validators.minLength(10)]],
  });

  // Step 2: Plan Selection
  planForm = this.fb.group({
    productId:        [null as number | null, Validators.required],
    paymentFrequency: ['annual', Validators.required],
  });

  // Step 3: Beneficiary
  beneficiaryForm = this.fb.group({
    beneficiaryName:     ['สมหญิง ใจดี', [Validators.required, Validators.minLength(3)]],
    beneficiaryRelation: ['คู่สมรส',      Validators.required],
  });

  selectedProduct = computed(() => {
    const id = this.planForm.get('productId')?.value;
    return id ? this.products().find((p) => p.id === id) ?? null : null;
  });

  ngOnInit(): void {
    if (this.products().length === 0) {
      this.policyService.getProducts().pipe(takeUntil(this.destroy$)).subscribe();
    }
  }

  nextStep(): void {
    if (this.currentStep() === 1) {
      this.personalForm.markAllAsTouched();
      if (this.personalForm.invalid) return;
    }
    if (this.currentStep() === 2) {
      this.planForm.markAllAsTouched();
      if (this.planForm.invalid) return;
    }
    this.currentStep.update((s) => (s < 3 ? ((s + 1) as Step) : s));
  }

  prevStep(): void {
    this.currentStep.update((s) => (s > 1 ? ((s - 1) as Step) : s));
  }

  submit(): void {
    this.beneficiaryForm.markAllAsTouched();
    if (this.beneficiaryForm.invalid) return;

    const userId = this.authService.currentUser()?.id;
    if (!userId) return;

    const application: PolicyApplication = {
      ...this.personalForm.getRawValue() as any,
      productId: this.planForm.getRawValue().productId!,
      paymentFrequency: this.planForm.getRawValue().paymentFrequency as any,
      ...this.beneficiaryForm.getRawValue(),
    };

    this.isSubmitting.set(true);
    this.policyService
      .applyPolicy(application)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (policy) => {
          this.isSubmitting.set(false);
          this.toastService.success('สมัครกรมธรรม์สำเร็จ! กรุณารอการตรวจสอบ');
          this.router.navigate(['/policy', policy.id]);
        },
        error: () => {
          this.isSubmitting.set(false);
          this.toastService.error('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
        },
      });
  }

  isInvalid(ctrl: AbstractControl | null): boolean {
    return !!(ctrl?.invalid && ctrl.touched);
  }

  getFrequencyLabel(freq: string): string {
    const map: Record<string, string> = {
      monthly: 'รายเดือน', quarterly: 'รายไตรมาส', annual: 'รายปี',
    };
    return map[freq] ?? freq;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
