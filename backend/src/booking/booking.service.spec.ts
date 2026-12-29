import { Types } from 'mongoose';
import { Test, TestingModule } from '@nestjs/testing';
import { BookingService } from './booking.service';
import { createSmartKidsMocker } from '../test-utils/mock-providers';

describe('BookingService', () => {
  let service: BookingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BookingService],
    })
      .useMocker(createSmartKidsMocker())
      .compile();

    service = module.get<BookingService>(BookingService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});

describe('Booking enrollment', () => {
  it.each(['PENDING', 'CANCELLED', 'COMPLETED'])(
    'rejects conflict or closed class (%s)',
    async (status) => {
      const session = {};
      const updateOne = jest.fn().mockResolvedValue({ matchedCount: 1 });
      const findOneAndUpdate = jest.fn();
      const model = {
        db: {
          collection: () => ({ updateOne }),
          transaction: (work: any) => work(session),
        },
        findById: () => ({
          session: async () => ({
            status,
            startTime: new Date(100),
            endTime: new Date(200),
          }),
        }),
        findOne: () => ({ session: async () => ({ _id: 'other' }) }),
        findOneAndUpdate,
      };
      const service = new BookingService(model as any);
      await expect(
        service.addStudent(
          String(new Types.ObjectId()),
          String(new Types.ObjectId()),
        ),
      ).rejects.toThrow(status === 'PENDING' ? 'trùng lịch' : 'đóng đăng ký');
      expect(updateOne).toHaveBeenLastCalledWith(
        expect.anything(),
        { $inc: { revision: 1 } },
        { session },
      );
      expect(findOneAndUpdate).not.toHaveBeenCalled();
    },
  );
});
