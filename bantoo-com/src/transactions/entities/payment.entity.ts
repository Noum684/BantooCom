import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

export type PaymentMethod = 'cash' | 'orange_money' | 'wave' | 'moov_money' | 'card' | 'cinetpay' | 'other';
export type PaymentStatus = 'pending' | 'succeeded' | 'refunded' | 'failed';
/** manual = saisi par un opérateur ; online = acheté par le client sur la page publique */
export type PaymentSource = 'manual' | 'online';

@Entity('payments')
@Index(['companyId', 'createdAt'])
export class Payment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  companyId!: string;

  /** Référence lisible, ex. PAY-7QH3M2XK */
  @Column({ type: 'varchar', length: 30, unique: true })
  reference!: string;

  @Column({ type: 'uuid', nullable: true })
  eventId!: string | null;

  @Column({ type: 'uuid', nullable: true })
  merchantId!: string | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  payerName!: string | null;

  @Column({ type: 'varchar', length: 30, nullable: true })
  payerPhone!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  payerEmail!: string | null;

  @Column({ type: 'varchar', length: 10, default: 'manual' })
  source!: PaymentSource;

  @Column({ type: 'int' })
  amount!: number;

  @Column({ type: 'int', default: 1 })
  quantity!: number;

  @Column({ type: 'varchar', length: 3, default: 'XOF' })
  currency!: string;

  @Column({ type: 'varchar', default: 'cash' })
  method!: PaymentMethod;

  /** Identifiant de la transaction côté opérateur (Orange Money, Wave…) */
  @Column({ type: 'varchar', length: 100, nullable: true })
  externalRef!: string | null;

  @Column({ type: 'varchar', default: 'succeeded' })
  status!: PaymentStatus;

  @Column({ type: 'uuid', nullable: true })
  createdById!: string | null;

  @Column({ type: 'timestamp', nullable: true })
  refundedAt!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;
}
