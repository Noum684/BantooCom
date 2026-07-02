import { Test, TestingModule } from '@nestjs/testing';
import { CampagnsService } from './compagn.service';

describe('CampagnsService', () => {
  let service: CampagnsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CampagnsService],
    }).compile();

    service = module.get<CampagnsService>(CampagnsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
