import { Test, TestingModule } from '@nestjs/testing';
import { FinanceService } from './finance.service';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('FinanceService', () => {
  let service: FinanceService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FinanceService],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    service = module.get<FinanceService>(FinanceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
