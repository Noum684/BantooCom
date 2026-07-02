import { Injectable } from '@nestjs/common';
import { GroupContactEntity } from './entities/group-contact.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contact } from '../contact/entities/contact.entity';
import { GroupEntity } from '../group/entities/group.entity';

@Injectable()
export class GroupContactService {
    constructor(
        @InjectRepository(GroupContactEntity)
        private groupContactRepository: Repository<GroupContactEntity>,

        @InjectRepository(GroupEntity)
        private groupRepository: Repository<GroupEntity>,

        @InjectRepository(Contact)
        private contactRepository: Repository<Contact>,
    ) {}

    async addContactToGroup(groupId: string, contactId: string) {
        const group = await this.groupRepository.findOne({ where: { id: groupId } });
        const contact = await this.contactRepository.findOne({ where: { id: contactId } });
        if (!group || !contact) throw new Error('Group or Contact not found');

        const groupContact = this.groupContactRepository.create({ group, contact });
        return this.groupContactRepository.save(groupContact);
    }

    findAll() {
        return this.groupContactRepository.find({ relations: ['group', 'contact'] });
    }
}
