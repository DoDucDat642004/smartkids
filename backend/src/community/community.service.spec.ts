import { Test, TestingModule } from '@nestjs/testing';
import { CommunityService } from './community.service';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('CommunityService', () => {
  let service: CommunityService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CommunityService],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    service = module.get<CommunityService>(CommunityService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
