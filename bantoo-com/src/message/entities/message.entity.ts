import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';
import { Campagn } from '../../compagn/entities/compagn.entity';
import { Contact } from '../../contact/entities/contact.entity';
import { Provider } from '../../providers/entities/providers.entity';

@Entity()
export class Message {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Campagn, (campagn) => campagn.messages, { onDelete: 'CASCADE' })
  campagn: Campagn;

  @ManyToOne(() => Contact, (contact) => contact.messages, { onDelete: 'CASCADE' })
  contact: Contact;

  @ManyToOne(() => Provider, (provider) => provider.messages, { onDelete: 'SET NULL', nullable: true })
  provider: Provider;

  @Column({ nullable: true })
  phone: string;

  @Column('text')
  content: string;

  @Column({ default: 'pending' })
  status: string; // pending | sent | failed

  @Column({ nullable: true })
  errorMessage: string;

  @Column({ nullable: true })
  externalId: string;

  @Column({ nullable: true })
  sentAt: Date;

  @CreateDateColumn()
  createdAt: Date;
}
