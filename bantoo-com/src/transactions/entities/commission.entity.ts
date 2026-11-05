import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

export type CommissionStatus = 'due' | 'paid' | 'cancelled';

@Entity('commissions')
@Index(['companyId', 'merchantId'])
export class Commission {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  companyId!: string;

  @Column({ type: 'uuid' })
  merchantId!: string;

  /** Une commission par paiement */
  @Column({ type: 'uuid', unique: true })
  paymentId!: string;

  @Column({
    type: 'numeric', precision: 5, scale: 2,
    transformer: { to: (v: number) => v, from: (v: string | null) => (v === null ? 0 : Number(v)) },
  })
  rate!: number;

  @Column({ type: 'int' })
  amount!: number;

  @Column({ type: 'varchar', default: 'due' })
  status!: CommissionStatus;

  @Column({ type: 'timestamp', nullable: true })
  paidAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;
}
