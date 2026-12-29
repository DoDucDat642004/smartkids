import { Test, TestingModule } from '@nestjs/testing';
import { BookingController } from './booking.controller';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('BookingController', () => {
  let controller: BookingController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BookingController],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    controller = module.get<BookingController>(BookingController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
