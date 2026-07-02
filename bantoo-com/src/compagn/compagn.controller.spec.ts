import { Test, TestingModule } from '@nestjs/testing';
import { CampagnsController } from './compagn.controller';

describe('CampagnsController', () => {
  let controller: CampagnsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CampagnsController],
    }).compile();

    controller = module.get<CampagnsController>(CampagnsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
