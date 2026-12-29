import { Test, TestingModule } from '@nestjs/testing';
import { MediaService } from './media.service';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('MediaService', () => {
  let service: MediaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [MediaService],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    service = module.get<MediaService>(MediaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
