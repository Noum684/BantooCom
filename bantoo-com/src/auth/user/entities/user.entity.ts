import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { Contact } from '../../../contact/entities/contact.entity';
import { Campagn } from '../../../compagn/entities/compagn.entity';
import { Template } from '../../../templates/entities/templates.entity';
import { Role } from '../../roles/entities/role.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  password!: string;

  @OneToMany(() => Role, (role) => role.users)
  roles: Role[];

  @Column({ default: 'active' })
  status!: string;

  @Column({ nullable: true })
  resetToken: string;
 
  @Column({ nullable: true, type: 'timestamp' })
  resetTokenExpiry: Date;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Contact, (contact) => contact.user)
  contacts: Contact[];

  @OneToMany(() => Campagn, (campagn) => campagn.user)
  campagns: Campagn[];

  @OneToMany(() => Template, (template) => template.user)
  templates: Template[];
  permission: any;
}