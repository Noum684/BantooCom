import { Entity, PrimaryGeneratedColumn, Column, OneToMany, CreateDateColumn } from 'typeorm';
import { Message } from '../../message/entities/message.entity';

@Entity()
export class Provider {

  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  name: string;

  @Column()
  type: string; // sms | whatsapp

  @Column({ nullable: true })
  apiKey: string;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => Message, (message) => message.provider)
  messages: Message[];

  @CreateDateColumn()
  createdAt: Date;
}
