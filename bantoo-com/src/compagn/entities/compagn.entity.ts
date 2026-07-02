import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, CreateDateColumn } from 'typeorm';
import { User } from '../../auth/user/entities/user.entity';
import { Template } from '../../templates/entities/templates.entity';
import { Message } from '../../message/entities/message.entity';
import { GroupEntity } from '../../group/entities/group.entity';

@Entity()
export class Campagn {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column()
  type!: string; // 'sms' | 'whatsapp'

  @Column({ type: 'text', nullable: true })
  message: string;

  @Column({ default: 'draft' })
  status!: string; // 'draft' | 'sent' | 'scheduled'

  @Column({ type: 'timestamp', nullable: true })
  scheduledAt: Date;

  @ManyToOne(() => User, (user) => user.campagns, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => Template,(template)=>template.campagns, { nullable: true, onDelete: 'SET NULL' })
  template: Template;

  /**
   * Groupe ciblé pour cette campagne. Si null, la campagne est envoyée
   * à tous les contacts de l'utilisateur (comportement par défaut).
   */
  @ManyToOne(() => GroupEntity, { nullable: true, onDelete: 'SET NULL' })
  group: GroupEntity;

  @OneToMany(() => Message, (message) => message.campagn)
  messages: Message[];

  @CreateDateColumn()
  createdAt: Date;
}
