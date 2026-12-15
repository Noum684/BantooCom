import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity('audit_logs')
export class AuditLog {

    @PrimaryGeneratedColumn('uuid') 
    id: string;

    @Column({ nullable: true }) 
    userId: string;
    
    @Column()  
    action: string; 

    @Column({ type:'jsonb', nullable: true }) 
    meta: Record<string, any>;

    @Column({ nullable: true }) 
    ip: string;

    @Column({ nullable: true }) 
    userAgent: string;
    
    @CreateDateColumn() created: Date;
}