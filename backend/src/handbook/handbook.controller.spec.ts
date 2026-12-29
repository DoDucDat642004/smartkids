import { Test, TestingModule } from '@nestjs/testing';
import { HandbookController } from './handbook.controller';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('HandbookController', () => {
  let controller: HandbookController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HandbookController],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    controller = module.get<HandbookController>(HandbookController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
