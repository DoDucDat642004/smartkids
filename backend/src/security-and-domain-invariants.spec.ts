import * as fs from 'fs';
import * as path from 'path';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { CreateBookingDto } from './booking/dto/create-booking.dto';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { Types } from 'mongoose';
import { RolesController } from './roles/roles.controller';
import { UsersController } from './users/users.controller';
import { BookingController } from './booking/booking.controller';
import { FilesController } from './files/files.controller';
import { FinanceController } from './finance/finance.controller';
import { AuditController } from './audit/audit.controller';
import { CoursesController } from './courses/courses.controller';
import { ShopController } from './shop/shop.controller';
import { GamificationController } from './gamification/gamification.controller';
import { ChatController } from './chat/chat.controller';
import { FinanceService } from './finance/finance.service';
import { BookingService } from './booking/booking.service';
import { GamificationService } from './gamification/gamification.service';
import { BadgeCriteriaType } from './gamification/entities/achievement.entity';
import { ShopService } from './shop/shop.service';
import { HandbookService } from './handbook/handbook.service';
import { Rarity } from './handbook/entities/handbook-item.entity';
import { UsersService } from './users/users.service';

function getEffectiveGuards(controllerClass: any, methodName: string): any[] {
  const classGuards =
    Reflect.getMetadata(GUARDS_METADATA, controllerClass) || [];
  const method = controllerClass.prototype[methodName];
  const methodGuards = method
    ? Reflect.getMetadata(GUARDS_METADATA, method) || []
    : [];
  return [...classGuards, ...methodGuards];
}

describe('SmartKids Security and Domain Invariants', () => {
  it('enforces global ValidationPipe, safe PORT default, and eliminates hardcoded 12345 JWT secret', () => {
    const mainSrc = fs.readFileSync(path.join(__dirname, 'main.ts'), 'utf8');
    const authModSrc = fs.readFileSync(
      path.join(__dirname, 'auth/auth.module.ts'),
      'utf8',
    );
    const jwtStratSrc = fs.readFileSync(
      path.join(__dirname, 'auth/strategy/jwt.strategy.ts'),
      'utf8',
    );

    expect(mainSrc).toContain('useGlobalPipes');
    expect(mainSrc).toContain('ValidationPipe');
    expect(mainSrc).not.toMatch(/listen\(\s*Number\(process\.env\.PORT\)\s*\)/);
    expect(authModSrc).not.toContain("'12345'");
    expect(jwtStratSrc).not.toContain("'12345'");
  });

  it('guards critical admin, write, upload, booking, and chat routes with JwtAuthGuard and RBAC', () => {
    expect(
      getEffectiveGuards(RolesController, 'create').length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      getEffectiveGuards(UsersController, 'updateRole').length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      getEffectiveGuards(UsersController, 'deleteUser').length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      getEffectiveGuards(UsersController, 'addGift').length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      getEffectiveGuards(BookingController, 'create').length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      getEffectiveGuards(BookingController, 'updateRecording').length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      getEffectiveGuards(FilesController, 'uploadFile').length,
    ).toBeGreaterThanOrEqual(1);
    expect(
      getEffectiveGuards(FinanceController, 'createPackage').length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      getEffectiveGuards(FinanceController, 'getSubscriptions').length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      getEffectiveGuards(AuditController, 'findAll').length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      getEffectiveGuards(CoursesController, 'createCourse').length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      getEffectiveGuards(ShopController, 'create').length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      getEffectiveGuards(GamificationController, 'createQuest').length,
    ).toBeGreaterThanOrEqual(2);
    expect(
      getEffectiveGuards(ChatController, 'talk').length,
    ).toBeGreaterThanOrEqual(1);
  });

  it('prevents client-supplied status=SUCCESS from activating free Subscriptions in FinanceService', async () => {
    const pkgId = new Types.ObjectId().toString();
    const savedDocs: any[] = [];
    const packageModel: any = {
      findById: jest.fn().mockResolvedValue({
        _id: pkgId,
        name: 'Pro Yearly',
        price: 990000,
        duration: 365,
        isActive: true,
      }),
    };
    const transactionModel: any = jest.fn((doc: any) => ({
      ...doc,
      save: jest.fn().mockImplementation(async () => {
        savedDocs.push(doc);
        return doc;
      }),
    }));
    const subscriptionSave = jest.fn();
    const subscriptionModel: any = Object.assign(
      jest.fn(() => ({ save: subscriptionSave })),
      { updateMany: jest.fn() },
    );

    const service = new FinanceService(
      packageModel,
      transactionModel,
      subscriptionModel,
    );

    const trx = await service.createTransaction({
      userId: 'student-1',
      packageId: pkgId,
      amount: 1,
      status: 'SUCCESS',
      method: 'BANK',
    } as any);

    expect(trx.status).toBe('PENDING');
    expect(trx.amount).toBe(990000);
    expect(subscriptionSave).not.toHaveBeenCalled();
  });

  it('validates booking time order, rejects overlapping tutor slots, and hides user emails from non-admins', async () => {
    const tutorId = new Types.ObjectId().toString();
    const populateStudents = jest.fn().mockReturnValue({
      sort: jest
        .fn()
        .mockReturnValue({ exec: jest.fn().mockResolvedValue([]) }),
    });
    const populateTutor = jest
      .fn()
      .mockReturnValue({ populate: populateStudents });
    const bookingModel: any = Object.assign(
      jest.fn((doc: any) => ({
        ...doc,
        save: jest.fn().mockResolvedValue(doc),
      })),
      {
        db: {
          collection: () => ({ updateOne: async () => ({ matchedCount: 1 }) }),
          transaction: (work: any) => work({}),
        },
        findOne: () => ({ session: async () => ({ _id: 'existing-overlap' }) }),
        find: jest.fn().mockReturnValue({ populate: populateTutor }),
      },
    );

    const service = new BookingService(bookingModel);

    await expect(
      service.create(new Types.ObjectId().toString(), {
        tutorId,
        startTime: '2026-12-30T10:00:00Z',
        endTime: '2026-12-30T09:00:00Z',
      }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.create(new Types.ObjectId().toString(), {
        tutorId,
        startTime: '2026-12-30T10:00:00Z',
        endTime: '2026-12-30T11:00:00Z',
      }),
    ).rejects.toThrow(BadRequestException);

    await service.findAll({}, false);
    expect(populateTutor).toHaveBeenCalledWith('tutor', 'fullName avatar');
    expect(populateStudents).toHaveBeenCalledWith(
      'students',
      'fullName avatar',
    );
  });

  it('writes achievementId (not badgeId), counts UserProcess lesson completions, and claims rewards atomically', async () => {
    const achId = new Types.ObjectId();
    const questModel: any = {
      findById: jest.fn().mockResolvedValue({
        _id: 'q1',
        target: 1,
        rewards: { gold: 25, xp: 10 },
      }),
    };
    const progressModel: any = {
      findOneAndUpdate: jest.fn().mockResolvedValue(null),
      findOne: jest.fn().mockResolvedValue({ progress: 1, isClaimed: true }),
    };
    const achievementModel: any = {
      find: jest.fn().mockReturnValue({
        exec: jest.fn().mockResolvedValue([
          {
            _id: achId,
            name: 'First 5 Lessons',
            imageUrl: 'badge.png',
            criteria: { type: BadgeCriteriaType.LESSONS_COMPLETED, value: 5 },
            rewards: { gold: 50, diamond: 2 },
          },
        ]),
      }),
    };
    const userBadgeModel: any = Object.assign(
      jest.fn((doc: any) => ({
        ...doc,
        save: jest.fn().mockResolvedValue(doc),
      })),
      {
        find: jest
          .fn()
          .mockReturnValue({ exec: jest.fn().mockResolvedValue([]) }),
        findOneAndUpdate: jest.fn().mockResolvedValue(null),
      },
    );
    const userModel: any = {
      findById: jest.fn().mockResolvedValue({
        _id: 'u1',
        stats: { currentXP: 0, streak: 0, gold: 0, diamond: 0 },
        save: jest.fn(),
      }),
      countDocuments: jest.fn().mockResolvedValue(0),
      updateOne: jest.fn().mockResolvedValue({ modifiedCount: 1 }),
    };
    const userProcessModel: any = {
      countDocuments: jest.fn().mockResolvedValue(5),
    };
    const usersService: any = { addGift: jest.fn(), addXp: jest.fn() };

    const service = new GamificationService(
      questModel,
      {} as any,
      achievementModel,
      progressModel,
      userBadgeModel,
      usersService,
      userModel,
      userProcessModel,
    );

    await service.checkAndUnlockAchievements('u1');
    expect(userProcessModel.countDocuments).toHaveBeenCalledWith({
      userId: 'u1',
      isCompleted: true,
    });
    expect(userBadgeModel.findOneAndUpdate).toHaveBeenCalledWith(
      { userId: 'u1', achievementId: achId.toString() },
      expect.objectContaining({
        $setOnInsert: expect.objectContaining({
          userId: 'u1',
          achievementId: achId.toString(),
        }),
      }),
      expect.objectContaining({ upsert: true }),
    );

    await expect(service.claimReward('u1', 'q1')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('enforces atomic currency deduction in ShopService.buyItem and HandbookService.openMysteryBox', async () => {
    const itemId = new Types.ObjectId().toString();
    const itemModel: any = {
      findById: jest.fn().mockResolvedValue({
        _id: itemId,
        price: 200,
        currency: 'GOLD',
      }),
    };
    const userModel: any = {
      findOneAndUpdate: jest.fn().mockResolvedValue(null),
      findById: jest.fn().mockResolvedValue({
        _id: 'u1',
        inventory: [],
        stats: { gold: 50, diamond: 0 },
      }),
    };

    const shopService = new ShopService(itemModel, userModel);
    await expect(shopService.buyItem('u1', itemId)).rejects.toThrow(
      BadRequestException,
    );
    expect(userModel.findOneAndUpdate).toHaveBeenCalled();

    const handbookItemModel: any = {
      find: jest.fn().mockReturnValue({
        exec: jest
          .fn()
          .mockResolvedValue([
            {
              _id: new Types.ObjectId(),
              name: 'Lion Sticker',
              rarity: Rarity.COMMON,
            },
          ]),
      }),
    };
    const handbookService = new HandbookService(
      handbookItemModel,
      { findOneAndUpdate: jest.fn() } as any,
      userModel,
    );
    await expect(handbookService.openMysteryBox('u1')).rejects.toThrow(
      BadRequestException,
    );
  });

  it('escapes regex metacharacters in UsersService.searchForAddStudent', async () => {
    const exec = jest.fn().mockResolvedValue(null);
    const select = jest.fn().mockReturnValue({ exec });
    const findOne = jest.fn().mockReturnValue({ select });
    const service = new UsersService(
      { findOne } as any,
      {} as any,
      {} as any,
      {} as any,
      {} as any,
    );

    await service.searchForAddStudent('kid+1(test)@school.edu');
    const regexUsed = findOne.mock.calls[0][0].email.$regex;
    expect(regexUsed).toBe('^kid\\+1\\(test\\)@school\\.edu$');
  });

  it('instantiates ValidationPipe with class-transformer and strips unwhitelisted fields at runtime', async () => {
    const pipe = new ValidationPipe({ whitelist: true, transform: true });
    const transformed = await pipe.transform(
      {
        tutorId: '507f1f77bcf86cd799439011',
        startTime: '2027-01-10T08:00:00.000Z',
        endTime: '2027-01-10T09:00:00.000Z',
        topic: 'Phonics',
        injectedAdminFlag: true,
      },
      { type: 'body', metatype: CreateBookingDto },
    );
    expect(transformed).toBeInstanceOf(CreateBookingDto);
    expect(
      (transformed as Record<string, unknown>).injectedAdminFlag,
    ).toBeUndefined();
  });
});
