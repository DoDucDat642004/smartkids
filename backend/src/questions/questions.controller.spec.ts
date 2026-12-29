import { Test, TestingModule } from '@nestjs/testing';
import { QuestionsController } from './questions.controller';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('QuestionsController', () => {
  let controller: QuestionsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [QuestionsController],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    controller = module.get<QuestionsController>(QuestionsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
