import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity()
export class Role {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ unique: true })
    name!: string;

    @Column({ nullable: true })
    description: string;

    @Column('simple-array', { nullable: true })
    permissions: string[];

    @Column({ default: false })
    isSystem: boolean; // rôles système non supprimables (admin, user)

    @CreateDateColumn()
    createdAt: Date;

    users: any[];
}