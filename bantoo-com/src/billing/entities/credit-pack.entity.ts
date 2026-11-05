import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../auth/user/entities/user.entity';


@Entity('credit_packs')
export class CreditPack {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;

  @Column({ type: 'varchar' })
  type: 'sms' | 'whatsapp';

  @Column({ type: 'int' })
  credits: number; // nombre de crédits achetés

  @Column({ type: 'int' })
  amount: number; // prix en FCFA

  @Column({ nullable: true })
  cinetpayTransactionId: string;

  @Column({ nullable: true })
  cinetpayPaymentToken: string;

  @Column({ type: 'varchar', default: 'pending' })
  status: 'pending' | 'paid' | 'failed';

  @Column({ type: 'timestamp', nullable: true })
  paidAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
