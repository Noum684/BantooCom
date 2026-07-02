import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, OneToMany } from 'typeorm';
import { User } from '../../auth/user/entities/user.entity';
import { Message } from '../../message/entities/message.entity';
import { GroupContactEntity } from '../../group-contact/entities/group-contact.entity';

@Entity()
export class Contact {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.contacts, { onDelete: 'CASCADE' })
  user: User;

  @Column()
  name: string;

  @Column()
  phone: string;

  @Column({ nullable: true })
  email: string;

  @Column({ default: 'active' })
  status: string;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Message, (message) => message.contact)
  messages: Message[];

  @OneToMany(() => GroupContactEntity, (gc) => gc.contact)
  groupContacts: GroupContactEntity[];
}