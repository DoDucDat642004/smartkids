import { Test, TestingModule } from '@nestjs/testing';
import { ShopController } from './shop.controller';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('ShopController', () => {
  let controller: ShopController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ShopController],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    controller = module.get<ShopController>(ShopController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
