import { Test, TestingModule } from '@nestjs/testing';
import { ChatController } from './chat.controller';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('ChatController', () => {
  let controller: ChatController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ChatController],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    controller = module.get<ChatController>(ChatController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
