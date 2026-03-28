import { Injectable, signal } from '@angular/core';
import { Observable, tap, map } from 'rxjs';
import { BaseApiService } from './base-api.service';
import { Policy, PolicyApplication, Product } from '../models';

@Injectable({ providedIn: 'root' })
export class PolicyService extends BaseApiService {
  // Signals for cached policy list
  private _policies = signal<Policy[]>([]);
  private _products = signal<Product[]>([]);

  readonly policies = this._policies.asReadonly();
  readonly products = this._products.asReadonly();

  getPoliciesByUser(userId: number): Observable<Policy[]> {
    return this.get<Policy[]>('/policies', { userId }).pipe(
      tap((list) => this._policies.set(list))
    );
  }

  getPolicyById(id: number): Observable<Policy> {
    return this.get<Policy>(`/policies/${id}`);
  }

  getProducts(): Observable<Product[]> {
    return this.get<Product[]>('/products').pipe(
      tap((list) => this._products.set(list))
    );
  }

  getProductById(id: number): Observable<Product> {
    return this.get<Product>(`/products/${id}`);
  }

  applyPolicy(application: PolicyApplication): Observable<Policy> {
    const newPolicy: Partial<Policy> = {
      userId: 1, // will be set by caller
      productId: application.productId,
      policyNumber: this.generatePolicyNumber(),
      status: 'pending',
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      premium: 0, // resolved from product
      coverage: 0,
      beneficiaryName: application.beneficiaryName,
      beneficiaryRelation: application.beneficiaryRelation,
    };
    return this.post<Policy>('/policies', newPolicy);
  }

  getPolicyWithProduct(policyId: number): Observable<Policy> {
    return this.getPolicyById(policyId).pipe(
      tap(async (policy) => {
        const product = await this.getProductById(policy.productId).toPromise();
        policy.product = product;
      })
    );
  }

  private generatePolicyNumber(): string {
    const year = new Date().getFullYear();
    const rand = Math.floor(Math.random() * 900000) + 100000;
    return `TL-${year}-${rand}`;
  }
}
