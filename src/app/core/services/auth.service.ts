import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { User, LoginRequest, AuthResponse } from '../models';
import { environment } from '../../../environments/environment';

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';
const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  // Signals for reactive state
  private _currentUser = signal<User | null>(this.loadUser());
  private _isLoading = signal(false);

  readonly currentUser = this._currentUser.asReadonly();
  readonly isLoggedIn = computed(() => this._currentUser() !== null);
  readonly isLoading = this._isLoading.asReadonly();

  private sessionTimer: ReturnType<typeof setTimeout> | null = null;

  login(credentials: LoginRequest): Observable<AuthResponse> {
    this._isLoading.set(true);
    // json-server doesn't have real auth — we simulate by querying users
    return this.http.get<User[]>(
      `${environment.apiUrl}/users?email=${credentials.email}&password=${credentials.password}`
    ).pipe(
      tap((users) => {
        if (!users.length) throw new Error('Invalid credentials');
        const user = users[0];
        const fakeToken = this.generateToken(user);
        this.persistSession(fakeToken, user);
        this._currentUser.set(user);
        this._isLoading.set(false);
        this.startSessionTimer();
      }),
      // Map to AuthResponse shape
      tap(() => {}),
      catchError((err) => {
        this._isLoading.set(false);
        return throwError(() => err);
      })
    ) as unknown as Observable<AuthResponse>;
  }

  logout(): void {
    this.clearSession();
    this._currentUser.set(null);
    this.clearSessionTimer();
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  refreshSession(): void {
    if (this.isLoggedIn()) {
      this.startSessionTimer();
    }
  }

  private generateToken(user: User): string {
    // Fake JWT-like token for demo purposes
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({ sub: user.id, email: user.email, exp: Date.now() + SESSION_TIMEOUT_MS }));
    const signature = btoa(`${user.id}:${user.email}`);
    return `${header}.${payload}.${signature}`;
  }

  private persistSession(token: string, user: User): void {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  private clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  private loadUser(): User | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  private startSessionTimer(): void {
    this.clearSessionTimer();
    this.sessionTimer = setTimeout(() => {
      this.logout();
    }, SESSION_TIMEOUT_MS);
  }

  private clearSessionTimer(): void {
    if (this.sessionTimer) {
      clearTimeout(this.sessionTimer);
      this.sessionTimer = null;
    }
  }
}
