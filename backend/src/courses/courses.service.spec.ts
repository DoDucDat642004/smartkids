import { Test, TestingModule } from '@nestjs/testing';
import { CoursesService } from './courses.service';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('CoursesService', () => {
  let service: CoursesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CoursesService],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    service = module.get<CoursesService>(CoursesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
