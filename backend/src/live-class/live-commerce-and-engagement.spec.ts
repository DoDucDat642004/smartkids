import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Types } from 'mongoose';
import { LiveClassService } from './live-class.service';
import { LiveClassController } from './live-class.controller';
import { LiveController } from 'src/live/live.controller';
import { BookingService } from 'src/booking/booking.service';
import { BookingController } from 'src/booking/booking.controller';
import { PracticeService } from 'src/practice/practice.service';
import { ShopService } from 'src/shop/shop.service';
import { HandbookService } from 'src/handbook/handbook.service';
import { Rarity } from 'src/handbook/entities/handbook-item.entity';
import { FinanceService } from 'src/finance/finance.service';
import { FriendsService } from 'src/friends/friends.service';
import { QuestionsService } from 'src/questions/questions.service';
import { CategoryService } from 'src/media/category.service';
import { CategoryController } from 'src/media/category.controller';
import { MediaService } from 'src/media/media.service';
import { CommunityService } from 'src/community/community.service';
import { PostsService } from 'src/posts/posts.service';
import { ChatService } from 'src/chat/chat.service';
import { FilesController } from 'src/files/files.controller';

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
      findOneAndDelete: jest.fn(),
      updateOne: jest.fn(),
      updateMany: jest.fn(),
      aggregate: jest.fn(),
    },
    overrides,
  );
  return model;
}

function makeChain<T>(result: T) {
  const chain: any = {
    skip: jest.fn(() => chain),
    limit: jest.fn(() => chain),
    sort: jest.fn(() => chain),
    populate: jest.fn(() => chain),
    select: jest.fn(() => chain),
    lean: jest.fn(() => chain),
    session: jest.fn(() => Promise.resolve(result)),
    exec: jest.fn(() => Promise.resolve(result)),
    then: (resolve: (val: T) => unknown, reject?: (err: unknown) => unknown) =>
      Promise.resolve(result).then(resolve, reject),
  };
  return chain;
}

describe('LiveClass, Booking, Practice, Shop, Handbook, Finance & Engagement', () => {
  it('manages LiveClass schedules, curriculum sync, calendar flattening, and room access guards', async () => {
    const liveClassModel = makeDocModel();
    const courseModel = makeDocModel();
    const unitModel = makeDocModel();
    const liveService = {
      createRoomToken: jest.fn().mockResolvedValue({ token: 'lk-jwt' }),
    };

    const service = new LiveClassService(liveClassModel, courseModel, unitModel);
    const controller = new LiveClassController(service, liveService as any);

    courseModel.findById.mockResolvedValueOnce(null);
    await expect(
      controller.createClass({ name: 'Lớp 1A', baseCourseId: 'c1' }),
    ).rejects.toThrow(NotFoundException);

    const l1 = new Types.ObjectId();
    const l2 = new Types.ObjectId();
    courseModel.findById.mockResolvedValueOnce({ _id: 'c1' });
    unitModel.find.mockReturnValueOnce(
      makeChain([{ lessons: [{ _id: l1 }] }]),
    );
    const created = await controller.createClass({
      name: 'Lớp 1A',
      baseCourseId: 'c1',
      tutorId: 't1',
    });
    expect(created.schedule).toHaveLength(1);
    expect(created.schedule[0].lessonId).toEqual(l1);

    liveClassModel.find.mockReturnValue(makeChain([{ name: 'Lớp 1A' }]));
    await controller.getPublicClasses('');
    await controller.getAllClassesAdmin();
    await controller.getMyClasses({ user: { _id: 's1' } });

    liveClassModel.findById.mockReturnValueOnce(makeChain({ name: 'Lớp 1A' }));
    await controller.getClassDetail('cls-1');

    await controller.updateClass('cls-1', { name: 'Lớp 1B' });
    await controller.deleteClass('cls-1');
    await controller.enrollClass({ user: { _id: 's1' } }, 'cls-1');
    await controller.addStudent('cls-1', 's2');
    await service.removeStudent('cls-1', 's2');
    await controller.updateSchedule('cls-1', l1.toString(), {
      startTime: '2026-12-30T08:00:00Z',
      endTime: '2026-12-30T09:00:00Z',
      recordingUrl: 'https://rec.example.com/1',
    });
    expect(liveClassModel.updateOne).toHaveBeenCalledWith(
      { _id: 'cls-1', 'schedule.lessonId': l1.toString() },
      {
        $set: expect.objectContaining({ 'schedule.$.liveRoomId': 'cls-1' }),
      },
    );

    liveClassModel.findById.mockResolvedValueOnce(null);
    await expect(controller.syncContent('missing')).rejects.toThrow(
      NotFoundException,
    );

    const liveClassDoc = {
      baseCourseId: 'c1',
      schedule: [
        {
          lessonId: { _id: l1 },
          startTime: '2026-12-30T08:00:00Z',
          recordingUrl: 'kept.mp4',
        },
      ],
      save: jest.fn().mockImplementation(async function (this: any) {
        return this;
      }),
    };
    liveClassModel.findById.mockResolvedValueOnce(liveClassDoc);
    unitModel.find.mockReturnValueOnce(
      makeChain([
        {
          lessons: [
            { _id: l2, order: 2 },
            { _id: l1, order: 1 },
          ],
        },
      ]),
    );
    const synced = await controller.syncContent('cls-1');
    expect(synced.schedule).toHaveLength(2);
    expect(synced.schedule[0].recordingUrl).toBe('kept.mp4');
    expect(synced.schedule[1].lessonId).toEqual(l2);

    liveClassModel.find.mockReturnValueOnce(
      makeChain([
        {
          _id: 'cls-1',
          name: 'Phonics',
          tutorId: { fullName: 'Cô Mai' },
          schedule: [
            {
              _id: 's-late',
              lessonId: { title: 'B2' },
              startTime: '2026-12-30T10:00:00Z',
              endTime: '2026-12-30T11:00:00Z',
            },
            {
              _id: 's-early',
              lessonId: { title: 'B1' },
              startTime: '2026-12-30T08:00:00Z',
              endTime: '2026-12-30T09:00:00Z',
            },
          ],
        },
      ]),
    );
    const events = await controller.getCalendarEvents();
    expect(events.map((e) => e._id)).toEqual(['s-early', 's-late']);

    liveClassModel.findById.mockReturnValueOnce(makeChain(null));
    await expect(
      controller.joinClassRoom({ user: { _id: 'u1' } }, 'missing'),
    ).rejects.toThrow(NotFoundException);

    liveClassModel.findById.mockReturnValue(
      makeChain({
        students: ['student-1'],
        tutorId: { _id: 'tutor-1' },
      }),
    );
    await expect(
      controller.joinClassRoom(
        { user: { _id: 'outsider', role: 'STUDENT' } },
        'cls-1',
      ),
    ).rejects.toThrow(UnauthorizedException);
    await expect(
      controller.joinClassRoom(
        { user: { _id: 'student-1', fullName: 'Bé', role: 'STUDENT' } },
        'cls-1',
      ),
    ).resolves.toEqual({ token: 'lk-jwt' });

    const bookingSvcMock = {
      findById: jest.fn().mockResolvedValue({
        students: ['student-1'],
        tutor: 'tutor-1',
      }),
      create: jest.fn().mockResolvedValue({ _id: 'bk-1' }),
    };
    const rolesSvcMock = {
      findById: jest.fn().mockResolvedValue({ name: 'ADMIN' }),
    };
    const liveCtrl = new LiveController(
      liveService as any,
      bookingSvcMock as any,
      rolesSvcMock as any,
    );
    await expect(
      liveCtrl.joinClass(
        { user: { _id: 'outsider', role: '' } },
        'bk-1',
      ),
    ).rejects.toThrow(UnauthorizedException);
    await expect(
      liveCtrl.joinClass(
        { user: { _id: 'admin-u', email: 'a@sk.vn', role: 'role-admin' } },
        'bk-1',
      ),
    ).resolves.toEqual({ token: 'lk-jwt' });
    await expect(
      liveCtrl.bookSession({ user: { _id: 'student-1' } }, { topic: '1-1' }),
    ).resolves.toEqual({ _id: 'bk-1' });
  });

  it('enforces BookingService participant locks, overlap rejection, PII projection, and tutor recording ownership', async () => {
    const lockUpdateOne = jest.fn().mockResolvedValue({ matchedCount: 1 });
    const bookingModel = makeDocModel();
    bookingModel.db = {
      collection: jest.fn(() => ({ updateOne: lockUpdateOne })),
      transaction: jest.fn((work: (s: any) => unknown) => work({ tx: 1 })),
    };

    const service = new BookingService(bookingModel);
    const ctrl = new BookingController(service);
    const tutorId = new Types.ObjectId().toHexString();
    const studentId = new Types.ObjectId().toHexString();
    const classId = new Types.ObjectId().toHexString();

    await expect(
      service.create('bad-student', { tutorId } as any),
    ).rejects.toThrow(BadRequestException);
    await expect(
      ctrl.create({ tutor: 'bad-tutor' } as any),
    ).rejects.toThrow(BadRequestException);
    await expect(
      service.create(studentId, {
        tutorId,
        startTime: 'invalid-date',
        endTime: '2026-12-30T10:00:00Z',
      } as any),
    ).rejects.toThrow('không hợp lệ');
    await expect(
      service.create(studentId, {
        tutorId,
        startTime: '2026-12-30T11:00:00Z',
        endTime: '2026-12-30T10:00:00Z',
      } as any),
    ).rejects.toThrow('lớn hơn thời gian bắt đầu');

    bookingModel.db.transaction.mockRejectedValueOnce({ code: 20 });
    await expect(
      ctrl.create({
        tutor: tutorId,
        startTime: '2026-12-30T09:00:00Z',
        endTime: '2026-12-30T10:00:00Z',
      } as any),
    ).rejects.toThrow(ServiceUnavailableException);

    bookingModel.findOne.mockReturnValueOnce(makeChain({ _id: 'conflict' }));
    await expect(
      service.create(studentId, {
        tutorId,
        startTime: '2026-12-30T09:00:00Z',
        endTime: '2026-12-30T10:00:00Z',
      } as any),
    ).rejects.toThrow('trùng lịch');

    bookingModel.findOne.mockReturnValue(makeChain(null));
    const booked = await service.create(studentId, {
      tutorId,
      topic: 'Speaking 1-1',
      startTime: '2026-12-30T09:00:00Z',
      endTime: '2026-12-30T10:00:00Z',
    } as any);
    expect(booked.title).toBe('Speaking 1-1');

    await ctrl.create({
      tutor: tutorId,
      startTime: '2026-12-30T14:00:00Z',
      endTime: '2026-12-30T15:00:00Z',
    } as any);

    const listChain = makeChain([]);
    bookingModel.find.mockReturnValue(listChain);
    await ctrl.findAll({ tutorId }, { user: { role: 'STUDENT' } });
    expect(listChain.populate).toHaveBeenCalledWith('tutor', 'fullName avatar');
    await ctrl.findAll({ studentId }, { user: { role: 'ADMIN' } });
    expect(listChain.populate).toHaveBeenCalledWith(
      'tutor',
      'fullName avatar email',
    );

    await expect(ctrl.addStudent('bad', studentId)).rejects.toThrow(
      BadRequestException,
    );
    bookingModel.findById.mockReturnValueOnce(
      makeChain({
        _id: classId,
        status: 'COMPLETED',
        startTime: new Date('2026-12-30T09:00:00Z'),
        endTime: new Date('2026-12-30T10:00:00Z'),
      }),
    );
    await expect(ctrl.addStudent(classId, studentId)).rejects.toThrow(
      'đóng đăng ký',
    );

    bookingModel.findById.mockReturnValueOnce(
      makeChain({
        _id: classId,
        status: 'PENDING',
        startTime: new Date('2026-12-30T09:00:00Z'),
        endTime: new Date('2026-12-30T10:00:00Z'),
      }),
    );
    bookingModel.findOneAndUpdate.mockReturnValueOnce(
      makeChain({ _id: classId }),
    );
    await ctrl.addStudent(classId, studentId);
    await service.removeStudent(classId, studentId);

    await expect(service.findById('bad')).rejects.toThrow(NotFoundException);
    bookingModel.findById.mockReturnValueOnce(makeChain(null));
    await expect(service.findById(classId)).rejects.toThrow(NotFoundException);

    await expect(
      ctrl.updateRecording(classId, { url: 'javascript:alert(1)' }, {}),
    ).rejects.toThrow(BadRequestException);

    bookingModel.findById.mockReturnValueOnce(
      makeChain({ _id: classId, tutor: tutorId }),
    );
    await expect(
      ctrl.updateRecording(
        classId,
        { url: 'https://video.example.com/rec.mp4' },
        { user: { _id: 'other-tutor', role: 'TUTOR' } },
      ),
    ).rejects.toThrow(ForbiddenException);

    bookingModel.findById.mockReturnValueOnce(
      makeChain({ _id: classId, tutor: tutorId }),
    );
    bookingModel.findByIdAndUpdate.mockResolvedValueOnce({
      status: 'COMPLETED',
    });
    await expect(
      ctrl.updateRecording(
        classId,
        { url: 'https://video.example.com/rec.mp4' },
        { user: { _id: tutorId, role: 'TUTOR' } },
      ),
    ).resolves.toMatchObject({ status: 'COMPLETED' });
  });

  it('exercises Practice, Shop, Handbook, Finance, Friends, Questions, Media, Community, Posts, Chat & Files', async () => {
    const pqModel = makeDocModel();
    const grModel = makeDocModel();
    const usersSvc = { addGift: jest.fn(), addXp: jest.fn() };
    const gamifSvc = { trackProgress: jest.fn() };
    const practice = new PracticeService(
      pqModel,
      grModel,
      usersSvc as any,
      gamifSvc as any,
    );
    await practice.create({ content: 'Q1' });
    pqModel.find.mockReturnValueOnce(makeChain([]));
    await practice.findAll({});
    await practice.update('q1', {});
    await practice.remove('q1');
    pqModel.aggregate.mockResolvedValue([]);
    await practice.getTopics('quiz');
    await practice.getGameQuestions('quiz', 'Animals', 5);
    grModel.aggregate.mockResolvedValueOnce([{ _id: 'quiz', highScore: 80 }]);
    const done = await practice.completePractice('u1', {
      gameType: 'quiz',
      topic: 'Animals',
      score: 100,
      earnedGold: undefined,
      earnedXP: undefined,
    });
    expect(done.isNewRecord).toBe(true);
    expect(usersSvc.addGift).toHaveBeenCalledWith('u1', { gold: 10 });
    expect(usersSvc.addXp).toHaveBeenCalledWith('u1', 20);
    grModel.find.mockReturnValueOnce(makeChain([]));
    await practice.getHistory('u1', 5);
    grModel.aggregate.mockResolvedValueOnce([]);
    await practice.getLeaderboard('quiz');

    const itemId = new Types.ObjectId().toHexString();
    const itemModel = makeDocModel();
    const shopUserModel = makeDocModel();
    const shop = new ShopService(itemModel, shopUserModel);
    await shop.create({ name: 'Fox', type: 'PET', price: 50 });
    expect(await shop.findAll('INVALID_TYPE')).toEqual([]);
    itemModel.find.mockReturnValueOnce(makeChain([{ name: 'Fox' }]));
    await shop.findAll('PET');
    itemModel.findByIdAndUpdate.mockReturnValueOnce(makeChain(null));
    await expect(shop.update(itemId, {})).rejects.toThrow(NotFoundException);
    itemModel.findByIdAndUpdate.mockReturnValueOnce(makeChain({ name: 'Fox2' }));
    await shop.update(itemId, { name: 'Fox2' });
    itemModel.findByIdAndDelete.mockReturnValueOnce(makeChain({}));
    await shop.remove(itemId);

    await expect(shop.buyItem('u1', 'bad-id')).rejects.toThrow(
      BadRequestException,
    );
    itemModel.findById.mockResolvedValue({
      _id: itemId,
      type: 'PET',
      currency: 'DIAMOND',
      price: 10,
    });
    shopUserModel.findOneAndUpdate.mockResolvedValueOnce(null);
    shopUserModel.findById.mockResolvedValueOnce({
      inventory: [new Types.ObjectId(itemId)],
    });
    await expect(shop.buyItem('u1', itemId)).rejects.toThrow('đã sở hữu');

    shopUserModel.findOneAndUpdate.mockResolvedValueOnce(null);
    shopUserModel.findById.mockResolvedValueOnce({ inventory: [] });
    await expect(shop.buyItem('u1', itemId)).rejects.toThrow(
      'không đủ diamond',
    );

    shopUserModel.findOneAndUpdate.mockResolvedValueOnce({
      stats: { diamond: 5 },
      inventory: [itemId],
    });
    const bought = await shop.buyItem('u1', itemId);
    expect(bought.message).toContain('Mua thành công');

    const equipDoc: any = {
      inventory: [new Types.ObjectId(itemId)],
      equipped: {},
      equippedPet: null,
      save: jest.fn(),
    };
    shopUserModel.findById.mockResolvedValue(equipDoc);
    const eq1 = await shop.equipItem('u1', itemId);
    expect(eq1.equipped.pet).toBe(itemId);
    const eq2 = await shop.equipItem('u1', itemId);
    expect(eq2.equipped.pet).toBeNull();

    const hbItemModel = makeDocModel();
    const userHbModel = makeDocModel();
    const hbUserModel = makeDocModel();
    const handbook = new HandbookService(hbItemModel, userHbModel, hbUserModel);
    await handbook.createItem({ word: 'Lion' });
    hbItemModel.find.mockReturnValueOnce(makeChain([]));
    await handbook.findAllItems();
    await handbook.deleteItem('h1');
    userHbModel.findOne.mockResolvedValueOnce(null);
    const col = await handbook.getMyCollection('u1');
    expect(col.items).toEqual([]);
    hbItemModel.find.mockReturnValueOnce(makeChain([]));
    await expect(handbook.openMysteryBox('u1')).rejects.toThrow(
      NotFoundException,
    );
    hbItemModel.find.mockReturnValue(
      makeChain([{ _id: 'c1', word: 'Lion', rarity: Rarity.LEGENDARY }]),
    );
    hbUserModel.findOneAndUpdate.mockResolvedValueOnce(null);
    await expect(handbook.openMysteryBox('u1')).rejects.toThrow('100 vàng');
    hbUserModel.findOneAndUpdate.mockResolvedValueOnce({ stats: { gold: 0 } });
    const drawn = await handbook.openMysteryBox('u1');
    expect(drawn.word).toBe('Lion');
    expect(await handbook.addItemsToUser('u1', [])).toEqual([]);
    await handbook.addItemsToUser('u1', ['c1']);

    const pkgModel = makeDocModel();
    const trxModel = makeDocModel();
    const subModel = makeDocModel();
    const finance = new FinanceService(pkgModel, trxModel, subModel);
    await finance.createPackage({ name: 'Pro', price: 299000, duration: 30 });
    pkgModel.find.mockReturnValueOnce(makeChain([]));
    await finance.getPackages(true);
    await finance.updatePackage('p1', {});
    await finance.deletePackage('p1');
    await expect(
      finance.createTransaction({ userId: 'u1', packageId: '' }),
    ).rejects.toThrow(BadRequestException);
    pkgModel.findById.mockResolvedValueOnce({ isActive: false });
    await expect(
      finance.createTransaction({ userId: 'u1', packageId: 'p1' }),
    ).rejects.toThrow(NotFoundException);
    pkgModel.findById.mockResolvedValue({
      _id: 'p1',
      isActive: true,
      price: 299000,
      duration: 30,
    });
    const trx = await finance.createTransaction({
      userId: 'u1',
      packageId: 'p1',
      method: 'momo',
    });
    expect(trx.method).toBe('MOMO');
    trxModel.findOneAndUpdate.mockResolvedValueOnce(null);
    await expect(finance.confirmTransaction('t-bad')).rejects.toThrow(
      BadRequestException,
    );
    trxModel.findOneAndUpdate.mockResolvedValueOnce({
      userId: 'u1',
      packageId: 'p1',
      status: 'SUCCESS',
    });
    await finance.confirmTransaction('t1');
    expect(subModel.updateMany).toHaveBeenCalled();
    trxModel.find.mockReturnValueOnce(makeChain([]));
    await finance.getTransactions('u1', false);
    subModel.find.mockReturnValueOnce(makeChain([]));
    await finance.getSubscriptions();

    const fModel = makeDocModel();
    const friends = new FriendsService(fModel);
    fModel.find.mockReturnValueOnce(
      makeChain([
        {
          requester: { _id: 'u1' },
          recipient: { _id: 'u2', fullName: 'B', isActive: true },
        },
      ]),
    );
    const flist = await friends.getFriends('u1');
    expect(flist[0].status).toBe('online');
    fModel.find.mockReturnValueOnce(
      makeChain([
        {
          _id: 'req-1',
          requester: { _id: 'u3', fullName: 'C' },
          createdAt: new Date(),
        },
      ]),
    );
    await friends.getRequests('u1');
    await expect(friends.sendRequest('u1', 'u1')).rejects.toThrow(
      BadRequestException,
    );
    fModel.findOne.mockResolvedValueOnce({ _id: 'dup' });
    await expect(friends.sendRequest('u1', 'u2')).rejects.toThrow(
      BadRequestException,
    );
    fModel.findOne.mockResolvedValueOnce(null);
    await friends.sendRequest('u1', 'u2');
    fModel.findOne.mockResolvedValueOnce(null);
    await expect(friends.acceptRequest('r1', 'u1')).rejects.toThrow(
      NotFoundException,
    );
    fModel.findOne.mockResolvedValueOnce({
      status: 'PENDING',
      save: jest.fn().mockResolvedValue({ status: 'ACCEPTED' }),
    });
    await friends.acceptRequest('r1', 'u1');
    await friends.removeFriend('u1', 'u2');
    await friends.rejectRequest('r1');

    const qModel = makeDocModel();
    const qSvc = new QuestionsService(qModel);
    await qSvc.create({ content: 'What is cat?' });
    qModel.find.mockReturnValueOnce(makeChain([]));
    await qSvc.findAll({ type: 'MCQ', difficulty: 'EASY', search: 'cat' });
    qModel.findById.mockReturnValueOnce(makeChain(null));
    await expect(qSvc.findOne('missing')).rejects.toThrow(NotFoundException);
    qModel.findById.mockReturnValueOnce(makeChain({ _id: 'q1' }));
    await qSvc.findOne('q1');
    qModel.findByIdAndUpdate.mockReturnValueOnce(makeChain({}));
    await qSvc.update('q1', {});
    qModel.findByIdAndDelete.mockReturnValueOnce(makeChain({}));
    await qSvc.remove('q1');

    const catModel = makeDocModel();
    const catCtrl = new CategoryController(new CategoryService(catModel));
    await catCtrl.create({ title: 'Songs' });
    expect(await catCtrl.findAll('invalid')).toEqual([]);
    catModel.find.mockReturnValueOnce(makeChain([]));
    await catCtrl.findAll('music');
    catModel.findById.mockReturnValueOnce(makeChain({}));
    await catCtrl.findOne('cat1');
    catModel.findByIdAndUpdate.mockReturnValue(makeChain({}));
    await catCtrl.addVideo('cat1', 'm1');
    await catCtrl.removeVideo('cat1', 'm1');
    await catCtrl.remove('cat1');

    const mediaModel = makeDocModel();
    const mediaSvc = new MediaService(mediaModel);
    await mediaSvc.create({ title: 'ABC Song' } as any);
    mediaModel.find.mockReturnValueOnce(makeChain([]));
    await mediaSvc.findAll({ type: 'VIDEO', search: 'ABC' });
    mediaModel.findByIdAndUpdate.mockReturnValueOnce(makeChain({}));
    await mediaSvc.update('m1', {});
    mediaModel.findByIdAndDelete.mockReturnValueOnce(makeChain({}));
    await mediaSvc.remove('m1');

    const commPostModel = makeDocModel();
    const reportModel = makeDocModel();
    const comm = new CommunityService(commPostModel, reportModel);
    expect(await comm.getPosts('BAD')).toEqual([]);
    commPostModel.find.mockReturnValueOnce(makeChain([]));
    await comm.getPosts('APPROVED');
    commPostModel.findByIdAndUpdate.mockReturnValue(makeChain({}));
    await comm.updatePostStatus('p1', 'APPROVED');
    commPostModel.findById.mockResolvedValueOnce({ likes: 2 });
    await comm.updatePostLike('p1', true);
    commPostModel.findByIdAndDelete.mockReturnValueOnce(makeChain({}));
    await comm.deletePost('p1');
    commPostModel.findById.mockResolvedValueOnce(null);
    await expect(comm.toggleFeature('missing')).rejects.toThrow(
      NotFoundException,
    );
    commPostModel.findById.mockResolvedValueOnce({
      isFeatured: false,
      save: jest.fn().mockResolvedValue({ isFeatured: true }),
    });
    await comm.toggleFeature('p1');
    expect(await comm.getReports('BAD')).toEqual([]);
    reportModel.find.mockReturnValueOnce(makeChain([]));
    await comm.getReports('OPEN');
    reportModel.findByIdAndUpdate.mockReturnValueOnce(makeChain({}));
    await comm.resolveReport('rep1', 'RESOLVED');

    const blogPostModel = makeDocModel();
    const posts = new PostsService(blogPostModel);
    const newBlog = await posts.create({ title: 'Học Tiếng Anh Vui' }, 'u1');
    expect(newBlog.slug).toContain('hoc-tieng-anh-vui-');
    blogPostModel.find.mockReturnValue(makeChain([]));
    await posts.findAll('TIPS');
    await posts.findAllAdmin();
    blogPostModel.findOneAndUpdate.mockReturnValueOnce(makeChain(null));
    await expect(posts.findBySlug('missing')).rejects.toThrow(
      NotFoundException,
    );
    blogPostModel.findOneAndUpdate.mockReturnValueOnce(
      makeChain({ slug: 'ok', views: 5 }),
    );
    await posts.findBySlug('ok');
    await posts.update('bp1', { title: 'Edit' });
    await posts.remove('bp1');

    const noKeyChat = new ChatService({
      get: jest.fn().mockReturnValue(''),
    } as unknown as ConfigService);
    const resting = await noKeyChat.talkToLion('Hello');
    expect(resting.reply).toContain('resting');

    const activeChat = new ChatService({
      get: jest.fn().mockReturnValue('fake-gemini-key'),
    } as unknown as ConfigService);
    (activeChat as any).model = {
      startChat: jest
        .fn()
        .mockReturnValueOnce({
          sendMessage: jest.fn().mockResolvedValue({
            response: Promise.resolve({ text: () => 'Hello little friend!' }),
          }),
        })
        .mockReturnValueOnce({
          sendMessage: jest.fn().mockRejectedValue(new Error('Quota exceeded')),
        }),
    };
    const okReply = await activeChat.talkToLion('Hi', [
      { role: 'student', text: 'Hello' },
    ]);
    expect(okReply.reply).toBe('Hello little friend!');
    const fallbackReply = await activeChat.talkToLion('Hi again');
    expect(fallbackReply.reply).toContain('needs a break');

    const filesCtrl = new FilesController();
    expect(() => filesCtrl.uploadFile(undefined as any, {})).toThrow(
      BadRequestException,
    );
    expect(() =>
      filesCtrl.uploadFile({ originalname: 'exploit.svg' } as any, {}),
    ).toThrow(BadRequestException);
    const uploaded = filesCtrl.uploadFile(
      {
        originalname: 'worksheet.pdf',
        filename: 'abc123.pdf',
        mimetype: 'application/pdf',
        size: 2048,
      } as any,
      { protocol: 'https', get: () => 'cdn.smartkids.vn' },
    );
    expect(uploaded.url).toBe('https://cdn.smartkids.vn/uploads/abc123.pdf');
  });
});
