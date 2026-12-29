import { Test, TestingModule } from '@nestjs/testing';
import { FriendsController } from './friends.controller';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('FriendsController', () => {
  let controller: FriendsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FriendsController],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    controller = module.get<FriendsController>(FriendsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
