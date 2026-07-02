import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, OneToMany } from 'typeorm';
import { User } from '../../auth/user/entities/user.entity';
import { Campagn } from '../../compagn/entities/compagn.entity';

@Entity()
export class Template {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.templates, { onDelete: 'CASCADE' })
  user: User;

  @Column()
  name: string;

  @Column('text')
  content: string;

  @Column()
  type: string; // sms | whatsapp


  @Column({ nullable: true })
  imageUrl: string;

  @OneToMany(() => Campagn, (campagn) => campagn.template)
  campagns: Campagn[];

  @CreateDateColumn()
  createdAt: Date;
}