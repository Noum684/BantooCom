import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { TicketEvent } from './ticket-event.entity';

/** reserved = en attente de paiement en ligne (place bloquée jusqu'à reservedUntil) */
export type TicketStatus = 'reserved' | 'valid' | 'used' | 'cancelled' | 'refunded';

@Entity('tickets')
@Index(['companyId', 'eventId'])
export class Ticket {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  companyId!: string;

  @Column({ type: 'uuid' })
  eventId!: string;

  @ManyToOne(() => TicketEvent, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'eventId' })
  event!: TicketEvent;

  /** Code lu par le scanner / QR (unique) */
  @Column({ type: 'varchar', length: 24, unique: true })
  code!: string;

  @Column({ type: 'varchar', length: 150 })
  holderName!: string;

  @Column({ type: 'varchar', length: 30, nullable: true })
  holderPhone!: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  holderEmail!: string | null;

  @Column({ type: 'int', default: 0 })
  price!: number;

  @Column({ type: 'varchar', default: 'valid' })
  status!: TicketStatus;

  @Column({ type: 'uuid', nullable: true })
  merchantId!: string | null;

  @Column({ type: 'uuid', nullable: true })
  paymentId!: string | null;

  @Column({ type: 'timestamp', nullable: true })
  usedAt!: Date | null;

  @Column({ type: 'timestamp', nullable: true })
  reservedUntil!: Date | null;

  @CreateDateColumn()
  createdAt!: Date;
}
