import { NotFoundException } from '@nestjs/common';
import { Types } from 'mongoose';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { MilestoneType } from './entities/user-milestone.entity';

function makeDocModel(overrides: Record<string, jest.Mock> = {}) {
  const model: any = jest.fn().mockImplementation((doc) => ({
    ...doc,
    _id: doc?._id || new Types.ObjectId(),
    save: jest.fn().mockImplementation(async function (this: any) {
      return this;
    }),
  }));
  Object.assign(
    model,
    {
      find: jest.fn(),
      findById: jest.fn(),
      findOne: jest.fn(),
      findByIdAndUpdate: jest.fn(),
      findByIdAndDelete: jest.fn(),
      findOneAndUpdate: jest.fn(),
      deleteMany: jest.fn(),
      countDocuments: jest.fn(),
      create: jest.fn(),
    },
    overrides,
  );
  return model;
}

function makeChain<T>(result: T) {
  const chain: any = {
    sort: jest.fn(() => chain),
    populate: jest.fn(() => chain),
    select: jest.fn(() => chain),
    lean: jest.fn(() => chain),
    exec: jest.fn(() => Promise.resolve(result)),
    then: (resolve: (val: T) => unknown, reject?: (err: unknown) => unknown) =>
      Promise.resolve(result).then(resolve, reject),
  };
  return chain;
}

describe('CoursesService & CoursesController Learning Progression', () => {
  let courseModel: any;
  let unitModel: any;
  let lessonModel: any;
  let userProcessModel: any;
  let usersService: {
    addXp: jest.Mock;
    addCurrency: jest.Mock;
    addInventoryItems: jest.Mock;
  };
  let practiceQuestionModel: any;
  let userMilestoneModel: any;
  let handbookService: { addItemsToUser: jest.Mock };
  let service: CoursesService;
  let controller: CoursesController;

  beforeEach(() => {
    courseModel = makeDocModel();
    unitModel = makeDocModel();
    lessonModel = makeDocModel();
    userProcessModel = makeDocModel();
    usersService = {
      addXp: jest.fn(),
      addCurrency: jest.fn(),
      addInventoryItems: jest.fn().mockResolvedValue([{ name: 'Crown' }]),
    };
    practiceQuestionModel = makeDocModel();
    userMilestoneModel = makeDocModel();
    handbookService = {
      addItemsToUser: jest.fn().mockResolvedValue([{ name: 'Lion Card' }]),
    };

    service = new CoursesService(
      courseModel,
      unitModel,
      lessonModel,
      userProcessModel,
      usersService as any,
      practiceQuestionModel,
      userMilestoneModel,
      handbookService as any,
    );
    controller = new CoursesController(service);
  });

  it('supports Course, Unit, and Lesson CRUD with cascading child cleanup', async () => {
    const createdCourse = await controller.createCourse({
      title: 'Phonics Starter',
    });
    expect(createdCourse.title).toBe('Phonics Starter');

    courseModel.find.mockReturnValueOnce(
      makeChain([{ title: 'Phonics Starter' }]),
    );
    await expect(controller.findAllCourses()).resolves.toHaveLength(1);

    courseModel.findByIdAndUpdate.mockResolvedValueOnce({
      title: 'Phonics L2',
    });
    await expect(
      controller.updateCourse('c1', { title: 'Phonics L2' }),
    ).resolves.toMatchObject({ title: 'Phonics L2' });

    const u1 = new Types.ObjectId();
    unitModel.find.mockResolvedValueOnce([{ _id: u1 }]);
    courseModel.findByIdAndDelete.mockResolvedValueOnce({ _id: 'c1' });
    await controller.deleteCourse('c1');
    expect(lessonModel.deleteMany).toHaveBeenCalledWith({
      unitId: { $in: [u1] },
    });
    expect(unitModel.deleteMany).toHaveBeenCalledWith({ courseId: 'c1' });

    const createdUnit = await controller.addUnit('c1', {
      title: 'Unit 1',
      videoUrl: 'intro.mp4',
    });
    expect(createdUnit.courseId).toBe('c1');

    unitModel.findByIdAndUpdate.mockResolvedValueOnce({ title: 'Unit 1B' });
    await controller.updateUnit('u1', { title: 'Unit 1B' });

    await controller.deleteUnit('u1');
    expect(lessonModel.deleteMany).toHaveBeenCalledWith({ unitId: 'u1' });
    expect(unitModel.findByIdAndDelete).toHaveBeenCalledWith('u1');

    const createdLesson = await controller.addLesson('u1', {
      title: 'Lesson 1',
    });
    expect(createdLesson.type).toBe('GAME');

    lessonModel.findByIdAndUpdate
      .mockResolvedValueOnce({ title: 'Lesson 1 Updated' })
      .mockResolvedValueOnce({ activities: [{ type: 'QUIZ' }] });
    await controller.updateLesson('l1', { title: 'Lesson 1 Updated' });
    await controller.updateContent('l1', [{ type: 'QUIZ' }]);

    lessonModel.findById.mockReturnValueOnce(makeChain({ _id: 'l1' }));
    await expect(service.findLesson('l1')).resolves.toMatchObject({
      _id: 'l1',
    });

    await controller.deleteLesson('l1');
    expect(lessonModel.findByIdAndDelete).toHaveBeenCalledWith('l1');
  });

  it('computes sequential COMPLETED -> UNLOCKED -> LOCKED states in getCourseTree', async () => {
    courseModel.findById.mockReturnValueOnce(makeChain(null));
    await expect(
      controller.getCourseTree('missing', { user: { _id: 'u1' } }),
    ).rejects.toThrow(NotFoundException);

    const cid = new Types.ObjectId().toHexString();
    const uid1 = new Types.ObjectId();
    const uid2 = new Types.ObjectId();
    const l1 = new Types.ObjectId();
    const l2 = new Types.ObjectId();
    const l3 = new Types.ObjectId();
    const l4 = new Types.ObjectId();

    courseModel.findById.mockReturnValueOnce(
      makeChain({ _id: cid, title: 'Kids English' }),
    );
    unitModel.find.mockReturnValueOnce(
      makeChain([
        { _id: uid1, title: 'U1' },
        { _id: uid2, title: 'U2' },
      ]),
    );
    userProcessModel.find.mockReturnValueOnce(
      makeChain([{ lessonId: l1 }, { lessonId: l4 }]),
    );
    lessonModel.find
      .mockReturnValueOnce(
        makeChain([
          { _id: l1, title: 'L1' },
          { _id: l2, title: 'L2' },
          { _id: l3, title: 'L3' },
        ]),
      )
      .mockReturnValueOnce(makeChain([{ _id: l4, title: 'L4' }]));

    const tree = await controller.getCourseTree(cid, {
      user: { _id: 'student-1' },
    });

    expect(tree.totalLessons).toBe(4);
    expect(tree.completedCount).toBe(2);
    expect(tree.units[0].status).toBe('ACTIVE');
    expect(tree.units[0].lessons.map((l: any) => l.status)).toEqual([
      'COMPLETED',
      'UNLOCKED',
      'LOCKED',
    ]);
    expect(tree.units[1].status).toBe('COMPLETED');
  });

  it('hydrates lesson activities with classified media, quiz options, and matching pairs', async () => {
    lessonModel.findById.mockReturnValueOnce(makeChain(null));
    await expect(controller.getLessonDetail('missing')).rejects.toThrow(
      NotFoundException,
    );

    lessonModel.findById.mockReturnValueOnce(
      makeChain({
        _id: 'l1',
        activities: [
          { type: 'QUIZ', data: { refId: 'q-audio' } },
          { type: 'MATCH', data: { refId: 'q-video' } },
          { type: 'FLASHCARD', data: { refId: 'q-image' } },
          { type: 'BROKEN', data: { refId: 'q-error', fallback: true } },
        ],
      }),
    );

    practiceQuestionModel.findById
      .mockReturnValueOnce(
        makeChain({
          content: 'Apple',
          mediaUrl: 'https://cdn.example.com/apple.mp3',
          correctAnswer: 'A',
          options: ['A', 'B'],
        }),
      )
      .mockReturnValueOnce(
        makeChain({
          content: 'Match pairs',
          mediaUrl: 'https://youtu.be/xyz',
          pairs: [{ left: 'Cat', right: 'Mèo' }],
        }),
      )
      .mockReturnValueOnce(
        makeChain({
          content: 'Lion',
          mediaUrl: 'https://cdn.example.com/lion.png',
        }),
      )
      .mockImplementationOnce(() => {
        throw new Error('DB timeout');
      });

    const detail: any = await controller.getLessonDetail('l1');
    expect(detail.activities[0].data.audio).toContain('apple.mp3');
    expect(detail.activities[0].data.options).toEqual([
      { id: 'opt-0', text: 'A', isCorrect: true },
      { id: 'opt-1', text: 'B', isCorrect: false },
    ]);
    expect(detail.activities[1].data.video).toContain('youtu.be');
    expect(detail.activities[1].data.pairs).toEqual([
      { contentA: 'Cat', contentB: 'Mèo' },
    ]);
    expect(detail.activities[2].data.image).toContain('lion.png');
    expect(detail.activities[3].data.fallback).toBe(true);
  });

  it('cascades lesson completion into unit and course milestone rewards and evaluates exams', async () => {
    lessonModel.findById.mockResolvedValueOnce(null);
    await expect(
      controller.completeLesson('missing', { user: { _id: 'u1' } }),
    ).rejects.toThrow(NotFoundException);

    const courseId = new Types.ObjectId();
    const unitId = new Types.ObjectId();
    const lessonId = new Types.ObjectId().toHexString();

    lessonModel.findById.mockResolvedValue({
      _id: lessonId,
      unitId,
      type: 'EXAM',
      examConfig: { passingScore: 80 },
      rewards: {
        xp: 20,
        gold: 15,
        diamond: 1,
        handbookItems: ['hb-1'],
        items: ['item-1'],
      },
    });
    unitModel.findById
      .mockReturnValueOnce(makeChain({ _id: unitId, courseId }))
      .mockResolvedValueOnce({
        _id: unitId,
        courseId,
        rewards: { gold: 50, xp: 100 },
      });

    userMilestoneModel.findOne
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(null);
    lessonModel.countDocuments
      .mockResolvedValueOnce(2)
      .mockResolvedValueOnce(2);
    userProcessModel.countDocuments
      .mockResolvedValueOnce(2)
      .mockResolvedValueOnce(2);
    unitModel.find.mockReturnValueOnce(makeChain([{ _id: unitId }]));
    courseModel.findById.mockResolvedValueOnce({
      _id: courseId,
      rewards: { gold: 500, diamond: 5 },
    });

    const completed = await controller.completeLesson(lessonId, {
      user: { _id: 'student-1' },
    });

    expect(completed).toMatchObject({
      message: 'Lesson completed',
      unitEarned: { gold: 50, xp: 100 },
      courseEarned: { gold: 500, diamond: 5 },
    });
    expect(handbookService.addItemsToUser).toHaveBeenCalledWith('student-1', [
      'hb-1',
    ]);
    expect(usersService.addInventoryItems).toHaveBeenCalledWith('student-1', [
      'item-1',
    ]);
    expect(userMilestoneModel.create).toHaveBeenCalledWith(
      expect.objectContaining({ type: MilestoneType.UNIT }),
    );
    expect(userMilestoneModel.create).toHaveBeenCalledWith(
      expect.objectContaining({ type: MilestoneType.COURSE }),
    );

    const failedExam = await controller.submitExam(
      lessonId,
      { score: 65 },
      { user: { _id: 'student-1' } },
    );
    expect(failedExam.passed).toBe(false);

    unitModel.findById.mockReturnValueOnce(makeChain({ _id: unitId, courseId }));
    userMilestoneModel.findOne.mockResolvedValueOnce({ isRewardClaimed: true });
    const passedExam = await controller.submitExam(
      lessonId,
      { score: 90 },
      { user: { _id: 'student-1' } },
    );
    expect(passedExam.passed).toBe(true);

    lessonModel.findById.mockResolvedValueOnce({ _id: 'l2', type: 'VIDEO' });
    await expect(
      service.submitExamResult('student-1', 'l2', 100),
    ).rejects.toThrow('không phải là bài kiểm tra');
  });
});
