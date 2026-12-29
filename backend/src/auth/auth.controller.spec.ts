import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('AuthController', () => {
  let controller: AuthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
