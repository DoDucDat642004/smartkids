import { Test, TestingModule } from '@nestjs/testing';
import { LiveClassController } from './live-class.controller';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('LiveClassController', () => {
  let controller: LiveClassController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LiveClassController],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    controller = module.get<LiveClassController>(LiveClassController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
