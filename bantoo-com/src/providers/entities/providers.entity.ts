import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne } from 'typeorm';
import { Message } from '../../message/entities/message.entity';

@Entity()
export class Provider {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({ default: 'sms' }) // 'sms' | 'whatsapp' | 'email'
  type!: string;

  @Column({ nullable: true })
  apiKey: string;

  @Column({ nullable: true })
  apiSecret: string;

  @ManyToOne(() => Message, (messages) => messages.provider, { onDelete: 'SET NULL', nullable: true })
  messages: Message;

  @Column({ nullable: true })
  config: string; // JSON stringifié pour config custom

  @Column({ default: false })
  isActive: boolean;

  @Column({ default: false })
  isDefault: boolean;

  @CreateDateColumn()
  createdAt: Date;
}