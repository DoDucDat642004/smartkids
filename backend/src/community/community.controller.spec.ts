import { Test, TestingModule } from '@nestjs/testing';
import { CommunityController } from './community.controller';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('CommunityController', () => {
  let controller: CommunityController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CommunityController],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    controller = module.get<CommunityController>(CommunityController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
