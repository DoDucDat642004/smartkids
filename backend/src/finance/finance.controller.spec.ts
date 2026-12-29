import { Test, TestingModule } from '@nestjs/testing';
import { FinanceController } from './finance.controller';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('FinanceController', () => {
  let controller: FinanceController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FinanceController],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    controller = module.get<FinanceController>(FinanceController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
