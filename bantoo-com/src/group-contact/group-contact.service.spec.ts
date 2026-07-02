import { Test, TestingModule } from '@nestjs/testing';
import { GroupContactService } from './group-contact.service';
import { beforeEach, describe, it } from 'node:test';

describe('GroupContactService', () => {
  let service: GroupContactService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GroupContactService],
    }).compile();

    service = module.get<GroupContactService>(GroupContactService);
  });

  // it('should be defined', () => {
  //   expect(service).toBeDefined();
  // });
});
