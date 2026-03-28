import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/login/login.component').then((m) => m.LoginComponent),
    canActivate: [guestGuard],
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
    canActivate: [authGuard],
  },
  {
    path: 'policy/:id',
    loadComponent: () =>
      import('./features/policy-detail/policy-detail.component').then(
        (m) => m.PolicyDetailComponent
      ),
    canActivate: [authGuard],
  },
  {
    path: 'apply-policy',
    loadComponent: () =>
      import('./features/apply-policy/apply-policy.component').then(
        (m) => m.ApplyPolicyComponent
      ),
    canActivate: [authGuard],
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
