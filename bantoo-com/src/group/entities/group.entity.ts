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

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => GroupContactEntity, (gc) => gc.group)
  groupContactEntities: GroupContactEntity[];
}
