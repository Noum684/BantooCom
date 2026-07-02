import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Provider } from './entities/providers.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ProvidersService {
  constructor(
    @InjectRepository(Provider)
    private providersRepository: Repository<Provider>,
  ) {}

  create(userId: string, data: Partial<Provider>) {
    const provider = this.providersRepository.create({
      ...data,
    });
    return this.providersRepository.save(provider);
  }

  findAll() {
    return this.providersRepository.find();
  }

  async findOne(id: string) {
    const provider = await this.providersRepository.findOne({ where: { id } });
    if (!provider) throw new NotFoundException('Provider introuvable');
    return provider;
  }

  async update(id: string, data: Partial<Provider>) {
    const provider = await this.findOne(id);
    Object.assign(provider, data);
    return this.providersRepository.save(provider);
  }

  async remove(id: string) {
    const provider = await this.findOne(id);
    return this.providersRepository.remove(provider);
  }
}
