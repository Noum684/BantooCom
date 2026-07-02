import { Provider } from './entities/providers.entity';
import { Repository } from 'typeorm';
export declare class ProvidersService {
    private providersRepository;
    constructor(providersRepository: Repository<Provider>);
    create(userId: string, data: Partial<Provider>): Promise<Provider>;
    findAll(): Promise<Provider[]>;
    findOne(id: string): Promise<Provider>;
    update(id: string, data: Partial<Provider>): Promise<Provider>;
    remove(id: string): Promise<Provider>;
}
