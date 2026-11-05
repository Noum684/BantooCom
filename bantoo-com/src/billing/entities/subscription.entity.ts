import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../auth/user/entities/user.entity';


export type PlanType = 'free' | 'starter' | 'business' | 'enterprise';
export type PaymentMethod = 'orange_money' | 'moov_money' | 'wave' | 'card';
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'cancelled';

@Entity('subscriptions')
export class Subscription {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;

  @Column({ type: 'varchar' })
  plan: PlanType;

  @Column({ type: 'int' })
  amount: number; // en FCFA

  @Column({ default: 'XOF' })
  currency: string;

  @Column({ type: 'varchar', nullable: true })
  paymentMethod: PaymentMethod;

  @Column({ nullable: true })
  cinetpayTransactionId: string;

  @Column({ nullable: true })
  cinetpayPaymentToken: string;

  @Column({ type: 'varchar', default: 'pending' })
  status: PaymentStatus;

  @Column({ type: 'timestamp', nullable: true })
  paidAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  expiresAt: Date;

  @Column({ default: false })
  autoRenew: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
