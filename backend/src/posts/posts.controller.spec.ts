import { Test, TestingModule } from '@nestjs/testing';
import { PostsController } from './posts.controller';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('PostsController', () => {
  let controller: PostsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PostsController],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    controller = module.get<PostsController>(PostsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
