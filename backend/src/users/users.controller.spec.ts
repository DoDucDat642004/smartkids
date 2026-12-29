import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('UsersController', () => {
  let controller: UsersController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
