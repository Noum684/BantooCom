import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GroupEntity } from './entities/group.entity';
import { Contact } from '../contact/entities/contact.entity';
import { GroupContactEntity } from '../group-contact/entities/group-contact.entity';

@Injectable()
export class GroupService {
    constructor(
        @InjectRepository(GroupEntity)
        private groupRepository: Repository<GroupEntity>,
        @InjectRepository(GroupContactEntity)
        private groupContactRepository: Repository<GroupContactEntity>,

        @InjectRepository(Contact)
        private contactRepository: Repository<Contact>,

    ) { }

    create(userId: string, data: Partial<GroupEntity>) {
        const group = this.groupRepository.create({
            ...data,
            user: { id: userId } as any,
        });
        return this.groupRepository.save(group);
    }

    findAllByUser(userId: string) {
        return this.groupRepository.find({
            where: { user: { id: userId } },
            relations: ['groupContactEntities', 'groupContactEntities.contact'],
            order: { createdAt: 'DESC' },
        });
    }

    async findOne(userId: string, id: string) {
        const group = await this.groupRepository.findOne({
            where: { id },
            relations: ['user', 'groupContactEntities', 'groupContactEntities.contact'],
        });
        if (!group) throw new NotFoundException('Groupe introuvable');
        if (group.user.id !== userId) throw new ForbiddenException('Accès refusé');
        return group;
    }

    async update(userId: string, id: string, data: Partial<GroupEntity>) {
        const group = await this.findOne(userId, id);
        Object.assign(group, data);
        return this.groupRepository.save(group);
    }

    async remove(userId: string, id: string) {
        const group = await this.findOne(userId, id);
        return this.groupRepository.remove(group);
    }

    async addContact(userId: string, groupId: string, contactId: string) {
        const group = await this.findOne(userId, groupId);
        const contact = await this.contactRepository.findOne({ where: { id: contactId } });
        if (!contact) throw new NotFoundException('Contact introuvable');

        const exists = await this.groupContactRepository.findOne({
            where: { group: { id: groupId }, contact: { id: contactId } },
        });
        if (exists) return exists;

        const gc = this.groupContactRepository.create({ group, contact });
        return this.groupContactRepository.save(gc);
    }

    async removeContact(userId: string, groupId: string, contactId: string) {
        await this.findOne(userId, groupId);
        const gc = await this.groupContactRepository.findOne({
            where: { group: { id: groupId }, contact: { id: contactId } },
        });
        if (!gc) throw new NotFoundException('Contact non trouvé dans ce groupe');
        return this.groupContactRepository.remove(gc);
    }
}


