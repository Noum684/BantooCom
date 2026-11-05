import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Provider } from './entities/providers.entity';

@Injectable()
export class ProvidersService {
  constructor(
    @InjectRepository(Provider)
    private providerRepo: Repository<Provider>,
  ) { }

  findAll() { return this.providerRepo.find({ order: { createdAt: 'DESC' } }); }

  findOne(id: string) { return this.providerRepo.findOne({ where: { id } }); }

  create(data: Partial<Provider>) {
    const provider = this.providerRepo.create(data);
    return this.providerRepo.save(provider);
  }

  async update(id: string, data: Partial<Provider>) {
    const provider = await this.providerRepo.findOne({ where: { id } });
    if (!provider) throw new NotFoundException('Provider introuvable');
    Object.assign(provider, data);
    return this.providerRepo.save(provider);
  }

  async remove(id: string) {
    const provider = await this.providerRepo.findOne({ where: { id } });
    if (!provider) throw new NotFoundException('Provider introuvable');
    return this.providerRepo.remove(provider);
  }

  async setDefault(id: string) {
    await this.providerRepo.update({}, { isDefault: false });
    await this.providerRepo.update(id, { isDefault: true });
    return { message: 'Provider par défaut mis à jour' };
  }
}

