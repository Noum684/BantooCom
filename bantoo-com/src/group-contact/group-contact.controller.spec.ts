import { Test, TestingModule } from '@nestjs/testing';
import { GroupContactController } from './group-contact.controller';

describe('GroupContactController', () => {
  let controller: GroupContactController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GroupContactController],
    }).compile();

    controller = module.get<GroupContactController>(GroupContactController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
