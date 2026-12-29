import { Test, TestingModule } from '@nestjs/testing';
import { GamificationService } from './gamification.service';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('GamificationService', () => {
  let service: GamificationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [GamificationService],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    service = module.get<GamificationService>(GamificationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
