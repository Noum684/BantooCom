import { User } from './entities/user.entity';

const PRIVATE = [
    'password', 'resetToken', 'resetTokenExpiry', 'twoFactorSecret', 'twoFactorBackupCodes',
    'twoFactorLastStep', 'tokenVersion', 'failedLogins', 'lockedUntil',
] as const;

/** Utilisateur sans aucun champ sensible : à utiliser pour toute réponse HTTP. */
export function publicUser(user: Partial<User>) {
    const copy: Record<string, unknown> = { ...user };
    for (const k of PRIVATE) delete copy[k];
    return copy;
}