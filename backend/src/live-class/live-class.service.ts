import { type PayloadRecord } from 'src/common/interfaces/authenticated-request.interface';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { LiveClass, SessionSchedule } from './entities/live-class.entity';
import { Course } from 'src/courses/entities/course.entity';
import { Unit } from 'src/courses/entities/unit.entity';

export interface CalendarSessionEvent {
  _id?: unknown;
  classId: unknown;
  title: string;
  start: Date | string;
  end: Date | string;
  tutor: unknown;
  resource: Record<string, unknown>;
}

@Injectable()
export class LiveClassService {
  constructor(
    @InjectModel(LiveClass.name) private liveClassModel: Model<LiveClass>,
    @InjectModel(Course.name) private courseModel: Model<Course>,
    @InjectModel(Unit.name) private unitModel: Model<Unit>,
  ) {}

  async create(createLiveClassDto: PayloadRecord) {
    const { name, baseCourseId, tutorId } = createLiveClassDto;

    const course = await this.courseModel.findById(baseCourseId);
    if (!course) throw new NotFoundException('Giáo trình không tồn tại');

    // Lấy tất cả Unit và Lesson của khóa học gốc
    const units = await this.unitModel
      .find({ courseId: baseCourseId })
      .populate('lessons');

    // Tạo mảng lịch trình trống (Copy cấu trúc)
    const initialSchedule: SessionSchedule[] = [];

    for (const unit of units) {
      const unitData = unit as unknown as { title?: string; lessons?: Array<{ _id: Types.ObjectId | string; title?: string; order?: number; type?: string; liveConfig?: unknown }> };
      if (unitData.lessons && unitData.lessons.length > 0) {
        for (const lesson of unitData.lessons) {
          initialSchedule.push({
            lessonId: lesson._id,
            startTime: null,
            endTime: null,
            liveRoomId: null,
            recordingUrl: null,
            quizId: null,
            isCompleted: false,
          });
        }
      }
    }

    const newClass = new this.liveClassModel({
      name,
      baseCourseId,
      tutorId,
      schedule: initialSchedule,
      isActive: true,
      students: [],
    });

    return newClass.save();
  }

  async findOne(id: string) {
    return this.liveClassModel
      .findById(id)
      .populate({
        path: 'schedule.lessonId',
        select: 'title type description thumbnail materials unitId videoUrl',
        populate: {
          path: 'unitId',
          select: 'title order',
        },
      })
      .populate('tutorId', 'fullName avatar email')
      .populate('baseCourseId', 'title') // Lấy tên khóa học gốc
      .exec();
  }

  async getMyClasses(userId: string) {
    return this.liveClassModel
      .find({ students: userId })
      .populate('baseCourseId', 'title thumbnail')
      .populate('tutorId', 'fullName avatar')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findAllAdmin() {
    return this.liveClassModel
      .find()
      .populate('baseCourseId', 'title')
      .populate('tutorId', 'fullName email')
      .sort({ createdAt: -1 })
      .exec();
  }

  async addStudent(classId: string, studentId: string) {
    return this.liveClassModel.findByIdAndUpdate(
      classId,
      { $addToSet: { students: studentId } },
      { new: true },
    );
  }

  async removeStudent(classId: string, studentId: string) {
    return this.liveClassModel.findByIdAndUpdate(
      classId,
      { $pull: { students: studentId } },
      { new: true },
    );
  }

  async updateSession(classId: string, lessonId: string, data: PayloadRecord) {
    // Tạo object update động để không bị ghi đè null lên dữ liệu cũ
    const updateFields: Record<string, unknown> = {};

    if (data.startTime) updateFields['schedule.$.startTime'] = data.startTime;
    if (data.endTime) updateFields['schedule.$.endTime'] = data.endTime;
    if (data.recordingUrl)
      updateFields['schedule.$.recordingUrl'] = data.recordingUrl;

    // Luôn set roomId bằng classId nếu là bài Live
    updateFields['schedule.$.liveRoomId'] = classId;

    return this.liveClassModel.updateOne(
      { _id: classId, 'schedule.lessonId': lessonId },
      { $set: updateFields },
    );
  }

  async syncContent(classId: string) {
    const liveClass = await this.liveClassModel.findById(classId);
    if (!liveClass) throw new NotFoundException('Lớp học không tồn tại');

    const units = await this.unitModel
      .find({ courseId: liveClass.baseCourseId })
      .populate('lessons')
      .sort({ order: 1 }); // Sắp xếp theo thứ tự Unit

    const existingSessionsMap = new Map<string, SessionSchedule>();
    if (liveClass.schedule) {
      liveClass.schedule.forEach((session) => {
        const lessonRef = session.lessonId as unknown as { _id?: { toString(): string }; toString(): string };
        const lessonId = lessonRef?._id ? lessonRef._id.toString() : String(session.lessonId);

        existingSessionsMap.set(lessonId, session);
      });
    }

    const newSchedule: SessionSchedule[] = [];

    for (const unit of units) {
      const unitData = unit as unknown as { title?: string; lessons?: Array<{ _id: Types.ObjectId | string; title?: string; order?: number; type?: string; liveConfig?: unknown }> };

      // Nếu unit có bài học
      if (unitData.lessons && unitData.lessons.length > 0) {
        // Sắp xếp lesson trong unit (quan trọng để hiển thị đúng thứ tự)
        const sortedLessons = unitData.lessons.sort(
          (a, b) => (a.order ?? 0) - (b.order ?? 0),
        );

        for (const lesson of sortedLessons) {
          const lessonIdStr = lesson._id.toString();

          // Kiểm tra xem bài này đã có trong lịch cũ chưa?
          const existingSession = existingSessionsMap.get(lessonIdStr);
          if (existingSession) {
            newSchedule.push(existingSession);
          } else {
            // TRƯỜNG HỢP 2: BÀI MỚI -> Thêm mới vào lịch với giá trị mặc định
            newSchedule.push({
              lessonId: lesson._id,
              startTime: null,
              endTime: null,
              liveRoomId: null,
              recordingUrl: null,
              quizId: null,
              isCompleted: false,
            });
          }
        }
      }
    }

    // Mongoose sẽ tự động thay thế mảng cũ bằng mảng mới (đã được merge)
    liveClass.schedule = newSchedule;
    return liveClass.save();
  }

  // Cập nhật thông tin lớp (Tên, Tutor, Trạng thái)
  async update(id: string, updateDto: PayloadRecord) {
    return this.liveClassModel.findByIdAndUpdate(id, updateDto, { new: true });
  }

  // Xóa lớp học
  async remove(id: string) {
    return this.liveClassModel.findByIdAndDelete(id);
  }

  // LẤY TOÀN BỘ LỊCH DẠY (Dành cho Calendar Admin)
  async getAllSessionsForCalendar() {
    const classes = await this.liveClassModel
      .find({ isActive: true })
      .populate({
        path: 'schedule.lessonId',
        select: 'title', // Lấy tên bài học
      })
      .populate('tutorId', 'fullName avatar') // Lấy tên GV
      .select('name schedule tutorId baseCourseId')
      .lean(); // Dùng lean() để chạy nhanh hơn


    const events: CalendarSessionEvent[] = [];

    classes.forEach((cls) => {
      if (cls.schedule && cls.schedule.length > 0) {
        cls.schedule.forEach((session) => {
          if (session.startTime && session.endTime) {
            const sessionWithId = session as SessionSchedule & { _id?: unknown };
            const lessonObj =
              typeof session.lessonId === 'object' &&
              session.lessonId !== null &&
              'title' in session.lessonId
                ? (session.lessonId as { title?: string })
                : null;
            events.push({
              _id: sessionWithId._id,
              classId: cls._id,
              title: `[${cls.name}] - ${lessonObj?.title || 'Bài học'}`,
              start: session.startTime,
              end: session.endTime,
              tutor: cls.tutorId,
              resource: {
                className: cls.name,
                lessonName: lessonObj?.title,
                recordingUrl: session.recordingUrl,
                liveRoomId: session.liveRoomId,
              },
            });
          }
        });
      }
    });

    return events.sort(
      (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime(),
    );
  }
}
