import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

export type MerchantStatus = 'active' | 'suspended';

/** Marchand / revendeur qui vend des tickets pour l'entreprise et touche une commission. */
@Entity('merchants')
@Index(['companyId'])
export class Merchant {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  companyId!: string;

  @Column({ type: 'varchar', length: 150 })
  name!: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  phone!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email!: string | null;

  /** Pourcentage de commission (0 – 100) */
  @Column({
    type: 'numeric', precision: 5, scale: 2, default: 0,
    transformer: { to: (v: number) => v, from: (v: string | null) => (v === null ? 0 : Number(v)) },
  })
  commissionRate!: number;

  @Column({ type: 'varchar', default: 'active' })
  status!: MerchantStatus;

  @CreateDateColumn()
  createdAt!: Date;
}
