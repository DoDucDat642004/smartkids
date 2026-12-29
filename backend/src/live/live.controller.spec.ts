import { Test, TestingModule } from '@nestjs/testing';
import { LiveController } from './live.controller';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('LiveController', () => {
  let controller: LiveController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LiveController],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    controller = module.get<LiveController>(LiveController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
