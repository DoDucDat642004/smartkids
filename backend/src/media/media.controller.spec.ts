import { Test, TestingModule } from '@nestjs/testing';
import { MediaController } from './media.controller';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('MediaController', () => {
  let controller: MediaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MediaController],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    controller = module.get<MediaController>(MediaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
