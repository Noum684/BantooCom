import { Contact } from '../../contact/entities/contact.entity';
import { GroupEntity } from '../../group/entities/group.entity';
import { Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class GroupContactEntity {

  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => GroupEntity, (group) => group.groupContactEntities, { onDelete: 'CASCADE' })
  group: GroupEntity;

  @ManyToOne(() => Contact, (contact) => contact.groupContacts, { onDelete: 'CASCADE' })
  contact: Contact;
}
