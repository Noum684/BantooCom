import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../../auth/user/entities/user.entity';
import { Company } from './company.entity';
import { Role } from '../../roles/entities/roles.entity';

export enum CompanyRole {
  ADMIN = 'ADMIN',
  MEMBER = 'MEMBER',
}

@Entity('company_members')
@Unique(['companyId', 'userId'])
@Unique(['userId'])
export class CompanyMember {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid' })
  companyId!: string;

  @Column({ type: 'uuid' })
  userId!: string;

  @Column({
    type: 'enum',
    enum: CompanyRole,
    default: CompanyRole.MEMBER,
  })
  role!: CompanyRole;

  /**
   * Rôle personnalisé du membre (jeu de permissions). Vide = comportement historique.
   * Les ADMIN d'entreprise ont toujours toutes les permissions, quel que soit ce champ.
   */
  @Column({ type: 'uuid', nullable: true })
  roleId!: string | null;

  @ManyToOne(() => Role, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'roleId' })
  customRole!: Role | null;

  @ManyToOne(() => Company, (company) => company.members, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'companyId' })
  company!: Company;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user!: User;

  @CreateDateColumn()
  createdAt!: Date;
}