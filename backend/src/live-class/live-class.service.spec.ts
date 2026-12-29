import { Test, TestingModule } from '@nestjs/testing';
import { LiveClassService } from './live-class.service';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('LiveClassService', () => {
  let service: LiveClassService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LiveClassService],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    service = module.get<LiveClassService>(LiveClassService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
