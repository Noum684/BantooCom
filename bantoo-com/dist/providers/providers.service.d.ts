import { Repository } from 'typeorm';
import { Provider } from './entities/providers.entity';
export declare class ProvidersService {
    private providerRepo;
    constructor(providerRepo: Repository<Provider>);
    findAll(): Promise<Provider[]>;
    findOne(id: string): Promise<Provider | null>;
    create(data: Partial<Provider>): Promise<Provider>;
    update(id: string, data: Partial<Provider>): Promise<Provider>;
    remove(id: string): Promise<Provider>;
    setDefault(id: string): Promise<{
        message: string;
    }>;
}
