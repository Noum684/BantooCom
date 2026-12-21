import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Profile, Strategy } from 'passport-google-oauth20';

/** Identité renvoyée par Google, déjà réduite à ce dont l'application a besoin. */
export interface GoogleIdentity {
  googleId: string;
  email: string;
  emailVerified: boolean;
  name: string;
  avatar?: string;
}

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
  constructor(config: ConfigService) {
    super({
      // Valeurs factices si Google n'est pas configuré : l'application démarre quand même,
      // et GoogleAuthGuard refuse la route (503) tant que les variables manquent.
      clientID: config.get<string>('GOOGLE_CLIENT_ID') || 'not-configured',
      clientSecret: config.get<string>('GOOGLE_CLIENT_SECRET') || 'not-configured',
      callbackURL: config.get<string>('GOOGLE_CALLBACK_URL') || 'http://localhost:3000/auth/google/callback',
      scope: ['email', 'profile'],
    });
  }

  validate(_accessToken: string, _refreshToken: string, profile: Profile): GoogleIdentity {
    const email = profile.emails?.[0];
    const verified = (profile as any)._json?.email_verified ?? email?.verified;
    return {
      googleId: profile.id,
      email: (email?.value ?? '').trim().toLowerCase(),
      emailVerified: verified === true || verified === 'true',
      name: profile.displayName || email?.value || 'Utilisateur',
      avatar: profile.photos?.[0]?.value,
    };
  }
}
