import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { CompanyMember } from './company-member.entity';


@Entity('companies')
export class Company {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({type:'varchar', length: 150 })
  name!: string;

  @Column({ type:'varchar', nullable: true, length: 30 })
  phone!: string | null;

  @Column({type:'varchar', nullable: true, length: 255 })
  email!: string | null;

  @Column({ type:'varchar', nullable: true, length: 255 })
  address!: string | null;

  @Column({ type:'varchar', nullable: true, length: 255 })
  website!: string | null;

  @Column({ type:'varchar', nullable: true, length: 500 })
  logoUrl!: string | null;

  @OneToMany(() => CompanyMember, (member) => member.company)
  members!: CompanyMember[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}