import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

/** Trace horodatée de l'acceptation des documents légaux (preuve de consentement). */
@Entity('user_consents')
@Index(['userId', 'version'])
export class UserConsent {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  userId!: string;

  @Column({ type: 'varchar', length: 20 })
  version!: string;

  @Column({ type: 'boolean', default: true })
  terms!: boolean;

  @Column({ type: 'boolean', default: true })
  privacy!: boolean;

  @Column({ type: 'boolean', default: true })
  cookies!: boolean;

  @Column({ type: 'varchar', length: 64, nullable: true })
  ip!: string | null;

  @Column({ type: 'varchar', length: 300, nullable: true })
  userAgent!: string | null;

  @CreateDateColumn()
  acceptedAt!: Date;
}
