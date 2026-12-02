import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AdminAuth } from './services/admin-auth';

export const adminAuthGuard: CanActivateFn = () => {
  const adminAuth = inject(AdminAuth);
  const router = inject(Router);

  if (adminAuth.isLoggedIn()) {
    return true;
  }

  return router.createUrlTree(['/admin/login']);
};
