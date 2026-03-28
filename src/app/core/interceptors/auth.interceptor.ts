import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const toastService = inject(ToastService);

  const token = authService.getToken();

  // Clone request and attach JWT if token exists
  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  // Reset session timer on every API call (activity detection)
  if (token) {
    authService.refreshSession();
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        toastService.error('Session หมดอายุ กรุณา Login ใหม่');
        authService.logout();
      } else if (error.status === 403) {
        toastService.error('คุณไม่มีสิทธิ์เข้าถึงข้อมูลนี้');
      } else if (error.status === 404) {
        toastService.warning('ไม่พบข้อมูลที่ต้องการ');
      } else if (error.status >= 500) {
        toastService.error('เกิดข้อผิดพลาดของระบบ กรุณาลองใหม่อีกครั้ง');
      } else if (error.status === 0) {
        toastService.error('ไม่สามารถเชื่อมต่อ Server ได้');
      }
      return throwError(() => error);
    })
  );
};
