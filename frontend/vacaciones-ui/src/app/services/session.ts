import { inject } from '@angular/core';
import { HttpClient, HttpInterceptorFn } from '@angular/common/http';
import { ResolveFn, Router } from '@angular/router';
import { catchError, EMPTY, switchMap, throwError } from 'rxjs';
import type { AuthUser } from './trip.service';

export const apiUrl = 'http://localhost:8080/api';

export const requireUser: ResolveFn<AuthUser> = () => {
  const router = inject(Router);
  return inject(HttpClient).get<AuthUser>(apiUrl + '/auth/me').pipe(
    catchError(() => {
      void router.navigateByUrl('/login', { replaceUrl: true });
      return EMPTY;
    })
  );
};

export const sessionInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(apiUrl + '/')) return next(request);
  const http = inject(HttpClient);
  const router = inject(Router);
  const send = (token?: string) => next(request.clone({
    withCredentials: true,
    setHeaders: token ? { 'X-CSRF-TOKEN': token } : {}
  })).pipe(catchError(error => {
    if (error.status === 401 && !request.url.startsWith(apiUrl + '/auth/login')
        && !request.url.endsWith('/auth/me')) {
      void router.navigateByUrl('/login');
    }
    return throwError(() => error);
  }));

  // The server rotates the session and CSRF token on successful login.
  if (request.method === 'GET') return send();
  return http.get<{token: string}>(apiUrl + '/auth/csrf').pipe(
    switchMap(({token}) => send(token))
  );
};
