import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

/** Pages réservées aux utilisateurs connectés. */
export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(Auth);
  const router = inject(Router);

  if (auth.isLoggedIn()) return true;
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/**
 * Pages réservées aux visiteurs (connexion, inscription…).
 * Un utilisateur déjà connecté est envoyé au tableau de bord.
 * (Avant : il était renvoyé vers /login, lui-même protégé par ce garde → boucle infinie,
 *  page figée sans aucune erreur en console.)
 */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(Auth);
  const router = inject(Router);

  if (!auth.isLoggedIn()) return true;
  return router.createUrlTree(['/dashboard']);
};
