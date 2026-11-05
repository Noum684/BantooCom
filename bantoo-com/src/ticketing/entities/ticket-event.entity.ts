import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

export type EventStatus = 'draft' | 'published' | 'closed' | 'cancelled';

@Entity('ticket_events')
@Index(['companyId'])
export class TicketEvent {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  companyId!: string;

  @Column({ type: 'varchar', length: 150 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'varchar', length: 200, nullable: true })
  venue!: string | null;

  @Column({ type: 'timestamp' })
  startsAt!: Date;

  @Column({ type: 'timestamp', nullable: true })
  endsAt!: Date | null;

  /** 0 = places illimitées */
  @Column({ type: 'int', default: 0 })
  capacity!: number;

  /** Prix unitaire en FCFA (0 = gratuit) */
  @Column({ type: 'int', default: 0 })
  price!: number;

  @Column({ type: 'varchar', length: 3, default: 'XOF' })
  currency!: string;

  @Column({ type: 'varchar', default: 'published' })
  status!: EventStatus;

  @Column({ type: 'uuid', nullable: true })
  createdById!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
