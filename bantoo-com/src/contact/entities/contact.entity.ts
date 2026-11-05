import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, OneToMany, JoinColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../../auth/user/entities/user.entity';
import { Message } from '../../message/entities/message.entity';
import { GroupContactEntity } from '../../group-contact/entities/group-contact.entity';
import { Company } from '../../company/entities/company.entity';

export type ConsentOrigin = 'import' | 'form' | 'api' | 'manual' | 'opt_in';
@Entity()
export class Contact {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // @ManyToOne(() => User, (user) => user.contacts, { onDelete: 'CASCADE' })
  // user: User;

  @Column()
  name: string;

  @Column()
  phone: string;

  @Column({ nullable: true })
  email: string;

  @Column({ default: 'active' })
  status: string;

  // @CreateDateColumn()
  // createdAt: Date;

  @OneToMany(() => Message, (message) => message.contact)
  messages: Message[];

  @OneToMany(() => GroupContactEntity, (gc) => gc.contact)
  groupContacts: GroupContactEntity[];

  // ── 𝙲𝙾𝙽𝚂𝙴𝙽𝚃𝙴𝙼𝙴𝙽𝚃 ─────────────────────────────────────────
  @Column({ default: false })
  hasConsent: boolean; // 𝚝𝚛𝚞𝚎 = 𝚊 𝚎𝚡𝚙𝚕𝚒𝚌𝚒𝚝𝚎𝚖𝚎𝚗𝚝 𝚌𝚘𝚗𝚜𝚎𝚗𝚝𝚒

  @Column({ nullable: true })
  consentOrigin: string; // 𝚌𝚘𝚖𝚖𝚎𝚗𝚝 𝚕𝚎 𝚌𝚘𝚗𝚜𝚎𝚗𝚝𝚎𝚖𝚎𝚗𝚝 𝚊 é𝚝é 𝚘𝚋𝚝𝚎𝚗𝚞

  @Column({ type: 'timestamptz', nullable: true, default: null })
  consentDate: Date | null; // 𝚚𝚞𝚊𝚗𝚍 𝚕𝚎 𝚌𝚘𝚗𝚜𝚎𝚗𝚝𝚎𝚖𝚎𝚗𝚝 𝚊 é𝚝é 𝚍𝚘𝚗𝚗é

  @Column({ nullable: true })
  consentNote: string; // 𝚗𝚘𝚝𝚎 𝚕𝚒𝚋𝚛𝚎 (𝚎𝚡: "𝚌𝚕𝚒𝚎𝚗𝚝 𝚒𝚗𝚜𝚌𝚛𝚒𝚝 𝚟𝚒𝚊 𝚏𝚘𝚛𝚖𝚞𝚕𝚊𝚒𝚛𝚎 𝚜𝚒𝚝𝚎 𝚠𝚎𝚋")

  @Column({ default: false })
  optedOut: boolean; // 𝚝𝚛𝚞𝚎 = 𝚊 𝚍𝚎𝚖𝚊𝚗𝚍é à 𝚜𝚎 𝚍é𝚜𝚒𝚗𝚜𝚌𝚛𝚒𝚛𝚎

  @Column({ type: 'timestamptz', nullable: true, default: null })
  optedOutAt: Date | null; // 𝚍𝚊𝚝𝚎 𝚍𝚎 𝚍é𝚜𝚒𝚗𝚜𝚌𝚛𝚒𝚙𝚝𝚒𝚘𝚗

  @Column({ type: 'varchar', nullable: true })
  optedOutReason: string | null;

  // ── 𝙲𝙷𝙰𝙼𝙿𝚂 𝙿𝙴𝚁𝚂𝙾𝙽𝙽𝙰𝙻𝙸𝚂É𝚂 ──────────────────────────────────
  @Column({ type: 'jsonb', nullable: true })
  customFields: Record<string, any>; // 𝚌𝚑𝚊𝚖𝚙𝚜 𝚖é𝚝𝚒𝚎𝚛 𝚏𝚕𝚎𝚡𝚒𝚋𝚕𝚎𝚜

  // ── 𝚃𝙰𝙶𝚂 / 𝚂𝙴𝙶𝙼𝙴𝙽𝚃𝚂 ───────────────────────────────────────
  @Column('simple-array', { nullable: true })
  tags: string[];

  // ── 𝚁𝙴𝙻𝙰𝚃𝙸𝙾𝙽 ──────────────────────────────────────────────
  @ManyToOne(() => User, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ nullable: true })
  userId: string;

  @ManyToOne(() => Company, { nullable: false, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'companyId' })
  company!: Company | null;

  @Column({ type: 'uuid', nullable:true })
  companyId!: string | null;

  @CreateDateColumn()
  createdAt: Date;
  @UpdateDateColumn()
  updateAt: Date;
}