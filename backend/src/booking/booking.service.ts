import { type QueryParams, type PayloadRecord } from 'src/common/interfaces/authenticated-request.interface';
import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ClientSession, Model, Types } from 'mongoose';
import { Booking, BookingDocument } from './entities/booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingService {
  constructor(
    @InjectModel(Booking.name) private bookingModel: Model<BookingDocument>,
  ) {}

  private parseAndValidateRange(
    startRaw: string | Date,
    endRaw: string | Date,
  ) {
    const start = new Date(startRaw);
    const end = new Date(endRaw);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw new BadRequestException('Thời gian lớp học không hợp lệ');
    }
    if (end.getTime() <= start.getTime()) {
      throw new BadRequestException(
        'Thời gian kết thúc phải lớn hơn thời gian bắt đầu',
      );
    }
    return { start, end };
  }

  // A shared write per participant prevents two snapshot reads from both
  // accepting overlapping bookings. Sort IDs to keep lock ordering stable.
  private async schedule<T>(
    participants: Types.ObjectId[],
    work: (session: ClientSession) => Promise<T>,
  ) {
    const db = this.bookingModel.db;
    const locks = db.collection('booking_participant_locks');
    const ids = [...new Set(participants.map(String))]
      .sort()
      .map((id) => new Types.ObjectId(id));
    for (const _id of ids) {
      await locks.updateOne(
        { _id },
        { $setOnInsert: { revision: 0 } },
        { upsert: true },
      );
    }
    try {
      return await db.transaction(async (session) => {
        for (const _id of ids) {
          const result = await locks.updateOne(
            { _id },
            { $inc: { revision: 1 } },
            { session },
          );
          if (!result.matchedCount)
            throw new ServiceUnavailableException('Thiếu khóa lịch học');
        }
        return work(session);
      });
    } catch (error: unknown) {
      if (typeof error === 'object' && error !== null && 'code' in error && (error as { code?: unknown }).code === 20) {
        throw new ServiceUnavailableException(
          'Đặt lịch cần MongoDB replica set.',
        );
      }
      throw error;
    }
  }

  private async ensureNoOverlap(
    session: ClientSession,
    start: Date,
    end: Date,
    tutor?: Types.ObjectId,
    student?: Types.ObjectId,
    exclude?: string,
  ) {
    const conflict = await this.bookingModel
      .findOne({
        ...(exclude ? { _id: { $ne: exclude } } : {}),
        status: { $ne: 'CANCELLED' },
        startTime: { $lt: end },
        endTime: { $gt: start },
        $or: [
          ...(tutor ? [{ tutor }] : []),
          ...(student ? [{ students: student }] : []),
        ],
      })
      .session(session);
    if (conflict) {
      throw new BadRequestException(
        'Khung giờ này đã bị trùng lịch dạy hoặc lịch học',
      );
    }
  }

  async create(userId: string, data: CreateBookingDto) {
    const rawTutorId = data.tutorId || data.tutor;
    if (!rawTutorId || !Types.ObjectId.isValid(rawTutorId)) {
      throw new BadRequestException('ID gia sư không hợp lệ');
    }
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('ID học viên không hợp lệ');
    }

    const { start, end } = this.parseAndValidateRange(
      data.startTime,
      data.endTime,
    );
    const tutorObjId = new Types.ObjectId(rawTutorId);
    const studentObjId = new Types.ObjectId(userId);

    return this.schedule([tutorObjId, studentObjId], async (session) => {
      await this.ensureNoOverlap(session, start, end, tutorObjId, studentObjId);
      const newClass = new this.bookingModel({
        title: data.topic || data.title || 'Lớp học 1-1',
        tutor: tutorObjId,
        startTime: start,
        endTime: end,
        students: [studentObjId],
        status: 'PENDING',
      });
      return newClass.save({ session });
    });
  }

  async findById(id: string): Promise<Booking> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('ID lớp học không đúng định dạng');
    }

    const booking = await this.bookingModel.findById(id).exec();
    if (!booking) {
      throw new NotFoundException('Không tìm thấy lớp học trong hệ thống');
    }
    return booking;
  }

  async createClass(data: CreateBookingDto) {
    const rawTutorId = data.tutor || data.tutorId;
    if (!rawTutorId || !Types.ObjectId.isValid(rawTutorId)) {
      throw new BadRequestException('ID gia sư không hợp lệ');
    }

    const { start, end } = this.parseAndValidateRange(
      data.startTime,
      data.endTime,
    );
    const tutorObjId = new Types.ObjectId(rawTutorId);
    return this.schedule([tutorObjId], async (session) => {
      await this.ensureNoOverlap(session, start, end, tutorObjId);
      const newClass = new this.bookingModel({
        title: data.title || data.topic || 'Lớp học 1-1',
        tutor: tutorObjId,
        startTime: start,
        endTime: end,
        students: [],
        status: 'PENDING',
      });
      return newClass.save({ session });
    });
  }

  async findAll(query: QueryParams = {}, includeEmails = false) {
    const filter: Record<string, unknown> = {};
    if (query?.tutorId) filter.tutor = query.tutorId;
    if (query?.studentId) filter.students = query.studentId;

    const projection = includeEmails
      ? 'fullName avatar email'
      : 'fullName avatar';

    return this.bookingModel
      .find(filter)
      .populate('tutor', projection)
      .populate('students', projection)
      .sort({ startTime: -1 })
      .exec();
  }

  async addStudent(classId: string, studentId: string) {
    if (
      !Types.ObjectId.isValid(classId) ||
      !Types.ObjectId.isValid(studentId)
    ) {
      throw new BadRequestException('ID lớp học hoặc học viên không hợp lệ');
    }
    const student = new Types.ObjectId(studentId);
    return this.schedule([student], async (session) => {
      const slot = await this.bookingModel.findById(classId).session(session);
      if (!slot) throw new NotFoundException('Không tìm thấy lớp học');
      if (slot.status !== 'PENDING')
        throw new BadRequestException('Lớp đã đóng đăng ký');
      await this.ensureNoOverlap(
        session,
        slot.startTime,
        slot.endTime,
        undefined,
        student,
        classId,
      );
      return this.bookingModel
        .findOneAndUpdate(
          { _id: classId, status: 'PENDING' },
          { $addToSet: { students: student } },
          { returnDocument: 'after', session },
        )
        .populate('students', 'fullName avatar');
    });
  }

  async removeStudent(classId: string, studentId: string) {
    return this.bookingModel.findByIdAndUpdate(
      classId,
      { $pull: { students: studentId } },
      { new: true },
    );
  }

  async updateRecording(classId: string, url: string, caller?: PayloadRecord) {
    if (!url || !/^https?:\/\//i.test(url.trim())) {
      throw new BadRequestException('Đường dẫn bản ghi không hợp lệ');
    }
    if (caller && String(caller.role || '').toUpperCase() === 'TUTOR') {
      const existing = await this.findById(classId);
      if (String(existing.tutor) !== String(caller._id)) {
        throw new ForbiddenException(
          'Gia sư chỉ được cập nhật bản ghi của lớp mình phụ trách',
        );
      }
    }
    return this.bookingModel.findByIdAndUpdate(
      classId,
      {
        recordingUrl: url.trim(),
        status: 'COMPLETED',
      },
      { new: true },
    );
  }
}
