import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { Contact } from '../../../contact/entities/contact.entity';
import { Campagn } from '../../../compagn/entities/compagn.entity';
import { Template } from '../../../templates/entities/templates.entity';
import { Role } from '../../roles/entities/role.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  password!: string;

  @OneToMany(() => Role, (role) => role.users)
  roles: Role[];

  @Column({ default: 'active' })
  status!: string;

  /**
   * Administrateur de la PLATEFORME Bantoo (voit tous les clients, achats et activités).
   * À ne pas confondre avec le rôle ADMIN d'une entreprise (CompanyRole).
   * Promu au démarrage via la variable ADMIN_EMAILS, ou depuis l'espace admin.
   */
  @Column({ type: 'boolean', default: false })
  isPlatformAdmin!: boolean;

  @Column({ nullable: true })
  avatar: string;

  @Column({ nullable: true })
  googleId: string;

  @Column({ nullable: true })
  resetToken: string;

  @Column({ nullable: true, type: 'timestamp' })
  resetTokenExpiry: Date;

  @OneToMany(() => Contact, (contact) => contact.user)
  contacts: Contact[];

  @OneToMany(() => Campagn, (campagn) => campagn.user)
  campagns: Campagn[];

  @OneToMany(() => Template, (template) => template.user)
  templates: Template[];
  permission: any;

  @Column({ type: 'varchar', default: 'free' })
  plan: 'free' | 'starter' | 'business' | 'enterprise';

  @Column({ type: 'int', default: 500 })
  smsCredits: number;

  @Column({ type: 'int', default: 200 })
  whatsappCredits: number;

  @Column({ type: 'timestamp', nullable: true })
  planExpiresAt: Date;

  @Column({ default: false })
  autoRenew: boolean;

  /** Incrémenté pour révoquer d'un coup tous les jetons déjà émis (changement de mot de passe, « déconnecter partout »). */
  @Column({ type: 'int', default: 0 })
  tokenVersion!: number;

  /** Échecs de connexion consécutifs (remis à 0 après un succès ou un verrouillage). */
  @Column({ type: 'int', default: 0 })
  failedLogins!: number;

  @Column({ type: 'timestamp', nullable: true })
  lockedUntil!: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt!: Date | null;

  // ── Double authentification (TOTP) ──
  @Column({ type: 'boolean', default: false })
  twoFactorEnabled!: boolean;

  /** Secret TOTP chiffré (AES-256-GCM). Jamais renvoyé : select: false. */
  @Column({ type: 'text', nullable: true, select: false })
  twoFactorSecret!: string | null;

  /** Empreintes SHA-256 (JSON) des codes de secours restants. */
  @Column({ type: 'text', nullable: true, select: false })
  twoFactorBackupCodes!: string | null;

  /** Dernière période TOTP acceptée : un code ne peut pas être rejoué. */
  @Column({ type: 'int', default: 0 })
  twoFactorLastStep!: number;

  @CreateDateColumn() createdAt: Date;
}