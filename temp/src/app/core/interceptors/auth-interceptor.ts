import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { Auth } from '../services/auth';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(Auth);
  const token = auth.getToken();

  // Le jeton n'est envoyé qu'à notre propre API (jamais à un domaine tiers).
  if (!token || !req.url.startsWith(environment.apiUrl)) return next(req);

  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    catchError((err: HttpErrorResponse) => {
      // Jeton refusé par le serveur (révoqué, compte désactivé…) : on ferme la session.
      // Les erreurs 401 de la connexion elle-même (mauvais mot de passe) sont laissées à la page.
      if (err.status === 401 && !req.url.includes('/auth/login') && !req.url.includes('/auth/2fa/login')) auth.logout();
      return throwError(() => err);
    }),
  );
};
