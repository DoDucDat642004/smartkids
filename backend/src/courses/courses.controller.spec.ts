import { Test, TestingModule } from '@nestjs/testing';
import { CoursesController } from './courses.controller';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('CoursesController', () => {
  let controller: CoursesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CoursesController],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    controller = module.get<CoursesController>(CoursesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
