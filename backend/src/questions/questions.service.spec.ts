import { Test, TestingModule } from '@nestjs/testing';
import { QuestionsService } from './questions.service';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('QuestionsService', () => {
  let service: QuestionsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [QuestionsService],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    service = module.get<QuestionsService>(QuestionsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
