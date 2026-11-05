import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

export type ScanResult = 'valid' | 'already_used' | 'invalid' | 'cancelled' | 'wrong_event';

@Entity('ticket_scans')
@Index(['companyId', 'eventId'])
export class TicketScan {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  companyId!: string;

  @Column({ type: 'uuid', nullable: true })
  eventId!: string | null;

  @Column({ type: 'uuid', nullable: true })
  ticketId!: string | null;

  @Column({ type: 'varchar', length: 64 })
  code!: string;

  @Column({ type: 'varchar' })
  result!: ScanResult;

  @Column({ type: 'uuid', nullable: true })
  scannedById!: string | null;

  @CreateDateColumn()
  scannedAt!: Date;
}
