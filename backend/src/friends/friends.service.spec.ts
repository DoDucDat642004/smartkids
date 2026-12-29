import { Test, TestingModule } from '@nestjs/testing';
import { FriendsService } from './friends.service';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('FriendsService', () => {
  let service: FriendsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FriendsService],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    service = module.get<FriendsService>(FriendsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
