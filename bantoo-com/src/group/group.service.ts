import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, EntityManager, In, Repository } from 'typeorm';
import { GroupEntity } from './entities/group.entity';
import { Contact } from '../contact/entities/contact.entity';
import { GroupContactEntity } from '../group-contact/entities/group-contact.entity';
import { CreateGroupDto, UpdateGroupDto } from './dto/group.dto';

@Injectable()
export class GroupService {
    constructor(
        @InjectRepository(GroupEntity)
        private groupRepository: Repository<GroupEntity>,
        @InjectRepository(GroupContactEntity)
        private groupContactRepository: Repository<GroupContactEntity>,
        @InjectRepository(Contact)
        private contactRepository: Repository<Contact>,
        private dataSource: DataSource,
    ) { }

    /**
     * Crée le groupe ET y rattache les contacts demandés, dans une seule transaction :
     * si le rattachement échoue, le groupe n'est pas créé à moitié.
     * Seuls les contacts de l'utilisateur sont retenus ; le reste est compté dans `contactsSkipped`.
     */
    create(userId: string, dto: CreateGroupDto) {
        return this.dataSource.transaction(async (m) => {
            const repo = m.getRepository(GroupEntity);
            const group = await repo.save(
                repo.create({ name: dto.name, description: dto.description ?? null, user: { id: userId } as any }),
            );
            const r = dto.contactIds?.length
                ? await this.attach(m, group.id, userId, dto.contactIds)
                : { added: 0, skipped: 0 };
            return { ...group, contactsAdded: r.added, contactsSkipped: r.skipped };
        });
    }

    findAllByUser(userId: string) {
        return this.groupRepository.find({
            where: { user: { id: userId } },
            relations: ['groupContactEntities', 'groupContactEntities.contact'],
            order: { createdAt: 'DESC' },
        });
    }

    /** Groupe de l'utilisateur uniquement. Un groupe d'autrui répond « introuvable » (on ne révèle pas son existence). */
    private async owned(userId: string, id: string) {
        const group = await this.groupRepository.findOne({ where: { id, user: { id: userId } } });
        if (!group) throw new NotFoundException('Groupe introuvable');
        return group;
    }

    /**
     * Le propriétaire n'est plus chargé (relation « user ») : avant, la réponse contenait
     * toute la ligne utilisateur, hachage du mot de passe compris.
     */
    async findOne(userId: string, id: string) {
        const group = await this.groupRepository.findOne({
            where: { id, user: { id: userId } },
            relations: ['groupContactEntities', 'groupContactEntities.contact'],
        });
        if (!group) throw new NotFoundException('Groupe introuvable');
        return group;
    }

    async update(userId: string, id: string, data: UpdateGroupDto) {
        const group = await this.owned(userId, id);
        if (data.name !== undefined) group.name = data.name;
        if (data.description !== undefined) group.description = data.description || null;
        return this.groupRepository.save(group);
    }

    async remove(userId: string, id: string) {
        const group = await this.owned(userId, id);
        await this.groupContactRepository.delete({ group: { id } });
        return this.groupRepository.remove(group);
    }

    /**
     * Rattache des contacts à un groupe, en 3 requêtes quel que soit leur nombre
     * (avant : 3 requêtes + rechargement du groupe entier PAR contact, et les erreurs étaient avalées).
     *  - seuls les contacts appartenant à l'utilisateur sont acceptés ;
     *  - ceux déjà dans le groupe sont ignorés.
     */
    private async attach(m: EntityManager, groupId: string, userId: string, contactIds: string[]) {
        const unique = [...new Set(contactIds)];
        const mine = await m.getRepository(Contact).find({ where: { id: In(unique), userId } as any, select: { id: true } });
        const mineIds = mine.map((c) => c.id);

        const present = mineIds.length
            ? await m.getRepository(GroupContactEntity).find({
                where: { group: { id: groupId }, contact: { id: In(mineIds) } },
                relations: ['contact'],
            })
            : [];
        const have = new Set(present.map((gc) => gc.contact.id));
        const toAdd = mineIds.filter((id) => !have.has(id));

        for (let i = 0; i < toAdd.length; i += 1000) {
            await m.getRepository(GroupContactEntity).insert(
                toAdd.slice(i, i + 1000).map((id) => ({ group: { id: groupId }, contact: { id } }) as any),
            );
        }
        return { added: toAdd.length, skipped: unique.length - toAdd.length };
    }

    async addContacts(userId: string, groupId: string, contactIds: string[]) {
        await this.owned(userId, groupId);
        const r = await this.dataSource.transaction((m) => this.attach(m, groupId, userId, contactIds));
        return { added: r.added, skipped: r.skipped, total: contactIds.length };
    }

    async addContact(userId: string, groupId: string, contactId: string) {
        const group = await this.owned(userId, groupId);
        // Le contact doit appartenir à l'utilisateur (avant : n'importe quel identifiant de contact était accepté).
        const contact = await this.contactRepository.findOne({ where: { id: contactId, userId } as any });
        if (!contact) throw new NotFoundException('Contact introuvable');

        const exists = await this.groupContactRepository.findOne({
            where: { group: { id: groupId }, contact: { id: contactId } },
        });
        if (exists) return exists;
        return this.groupContactRepository.save(this.groupContactRepository.create({ group, contact }));
    }

    async removeContact(userId: string, groupId: string, contactId: string) {
        await this.owned(userId, groupId);
        const gc = await this.groupContactRepository.findOne({
            where: { group: { id: groupId }, contact: { id: contactId } },
        });
        if (!gc) throw new NotFoundException('Contact non trouvé dans ce groupe');
        return this.groupContactRepository.remove(gc);
    }
}
