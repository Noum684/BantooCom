import { Entity, Column, ManyToOne, OneToMany, CreateDateColumn, PrimaryGeneratedColumn } from 'typeorm';
import { User } from '../../auth/user/entities/user.entity';
import { GroupContactEntity } from '../../group-contact/entities/group-contact.entity';

@Entity()
export class GroupEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => User, (user) => user.id, { onDelete: 'CASCADE' })
  user: User;

  @Column()
  name: string;

  /** Description libre. (Cette colonne manquait : le champ du formulaire était silencieusement ignoré.) */
  @Column({ type: 'varchar', length: 500, nullable: true })
  description: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => GroupContactEntity, (gc) => gc.group)
  groupContactEntities: GroupContactEntity[];
}
