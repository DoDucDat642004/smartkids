import {
  BadRequestException,
  ExecutionContext,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Reflector } from '@nestjs/core';
import * as bcrypt from 'bcrypt';
import { lastValueFrom, of } from 'rxjs';
import { Types } from 'mongoose';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { GamificationService } from 'src/gamification/gamification.service';
import { GamificationController } from 'src/gamification/gamification.controller';
import { BadgeCriteriaType } from 'src/gamification/entities/achievement.entity';
import { PermissionsGuard } from 'src/auth/guards/permissions.guard';
import {
  RolesGuard,
  classifyUserRole,
  isAdminOrStaff,
} from 'src/auth/guards/roles.guard';
import { JwtStrategy } from 'src/auth/strategy/jwt.strategy';
import { AuthService } from 'src/auth/auth.service';
import { AuditInterceptor } from 'src/audit/interceptors/audit.interceptor';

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
      updateOne: jest.fn(),
      countDocuments: jest.fn(),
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
    exec: jest.fn(() => Promise.resolve(result)),
    then: (resolve: (val: T) => unknown, reject?: (err: unknown) => unknown) =>
      Promise.resolve(result).then(resolve, reject),
  };
  return chain;
}

function makeCtx(req: Record<string, any>): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => req }),
    getHandler: () => () => undefined,
    getClass: () => class Dummy {},
  } as unknown as ExecutionContext;
}

describe('Users, Gamification, RBAC Guards, Auth & AuditInterceptor', () => {
  it('manages UsersService & UsersController accounts, XP level-up, profile attendance, friends, and equipment', async () => {
    const userModel = makeDocModel();
    const friendModel = makeDocModel();
    const badgeModel = makeDocModel();
    const studyLogModel = makeDocModel();
    const itemModel = makeDocModel();

    const service = new UsersService(
      userModel,
      friendModel,
      badgeModel,
      studyLogModel,
      itemModel,
    );
    const controller = new UsersController(service);

    const student = await controller.create({
      fullName: 'Bé An',
      email: 'an@sk.vn',
      password: 'Secret@123',
    } as any);
    expect(student.role).toBe('STUDENT');
    expect(student.studentId).toHaveLength(6);
    expect(await bcrypt.compare('Secret@123', student.password)).toBe(true);

    userModel.findOne.mockResolvedValueOnce({ email: 'dup@sk.vn' });
    await expect(
      controller.createTutor({
        email: 'dup@sk.vn',
        password: 'Secret@123',
      } as any),
    ).rejects.toThrow(BadRequestException);

    userModel.findOne.mockResolvedValueOnce(null);
    const tutor = await controller.createTutor({
      fullName: 'Cô Lan',
      email: 'lan@sk.vn',
      password: 'Secret@123',
      role: 'ADMIN',
    } as any);
    expect(tutor.role).toBe('TUTOR');

    userModel.findOne.mockResolvedValueOnce({ email: 'staff@sk.vn' });
    await expect(
      controller.createStaff({ email: 'staff@sk.vn', password: 'x' }),
    ).rejects.toThrow(BadRequestException);

    userModel.findOne.mockResolvedValueOnce(null);
    const staff = await controller.createStaff({
      email: 'staff@sk.vn',
      password: 'Secret@123',
      roleId: 'role-1',
    });
    expect(staff.studentId.startsWith('S')).toBe(true);

    const levelingUser = {
      stats: { level: 1, currentXP: 90, nextLevelXP: 100, gold: 10, diamond: 0 },
      save: jest.fn().mockImplementation(async function (this: any) {
        return this;
      }),
    };
    userModel.findById.mockResolvedValueOnce(levelingUser);
    await service.addXp('u1', 35);
    expect(levelingUser.stats).toEqual({
      level: 2,
      currentXP: 25,
      nextLevelXP: 120,
      gold: 60,
      diamond: 5,
    });

    userModel.find.mockReturnValue(makeChain([{ fullName: 'Bé An' }]));
    userModel.countDocuments.mockResolvedValue(1);
    await expect(
      controller.findAll({ role: 'STUDENT', search: 'An', page: 1, limit: 5 }),
    ).resolves.toMatchObject({ total: 1 });
    await expect(controller.getStaffs()).resolves.toHaveLength(1);
    await expect(controller.getLeaderboard()).resolves.toHaveLength(1);
    userModel.findOne.mockReturnValueOnce(makeChain({ email: 'an@sk.vn' }));
    userModel.findById.mockReturnValueOnce(makeChain({ _id: 'u1' }));
    await expect(service.findByEmail('an@sk.vn')).resolves.toBeDefined();
    await expect(service.findById('u1')).resolves.toBeDefined();

    userModel.findByIdAndUpdate.mockResolvedValueOnce(null);
    await expect(controller.updateStatus('missing', false)).rejects.toThrow(
      NotFoundException,
    );
    userModel.findByIdAndUpdate.mockResolvedValueOnce({ isActive: false });
    await expect(
      controller.updateStatus('u1', false),
    ).resolves.toMatchObject({ isActive: false });

    const giftedUser = {
      stats: { gold: 10, diamond: 2 },
      save: jest.fn().mockImplementation(async function (this: any) {
        return this;
      }),
    };
    userModel.findById.mockResolvedValueOnce(giftedUser);
    await controller.addGift('u1', { gold: 40, diamond: 3 });
    expect(giftedUser.stats).toEqual({ gold: 50, diamond: 5 });

    userModel.findById.mockReturnValueOnce(makeChain({ role: 'OLD' }));
    userModel.findByIdAndUpdate.mockReturnValueOnce(makeChain({ role: 'NEW' }));
    const roleWrap = await controller.updateRole('u1', 'NEW');
    expect(roleWrap._isAuditWrapper).toBe(true);

    await controller.deleteUser('u1');
    expect(userModel.findByIdAndDelete).toHaveBeenCalledWith('u1');

    const myId = new Types.ObjectId().toHexString();
    userModel.findById.mockReturnValueOnce(
      makeChain({
        _id: myId,
        studentId: 'ABC234',
        fullName: 'Bé Bình',
        email: 'binh@sk.vn',
        stats: { level: 3, currentXP: 50, nextLevelXP: 150, gold: 200, diamond: 4, streak: 5 },
        inventory: [],
        createdAt: new Date('2026-12-01T00:00:00Z'),
      }),
    );
    studyLogModel.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce({});
    badgeModel.find.mockReturnValueOnce(
      makeChain([{ _id: 'b1', name: 'Chăm chỉ', icon: '🌟' }]),
    );
    studyLogModel.find.mockReturnValueOnce(
      makeChain([{ date: '2026-12-05' }, { date: '2026-12-12' }]),
    );
    const profile = await controller.getProfile({ user: { _id: myId } });
    expect(profile.id).toBe('ABC234');
    expect(profile.badges).toHaveLength(1);
    expect(profile.attendance).toHaveLength(2);

    friendModel.find.mockReturnValueOnce(
      makeChain([
        {
          requester: { _id: new Types.ObjectId(myId) },
          recipient: { _id: 'f1', fullName: 'Friend 1', stats: { level: 2 } },
        },
        {
          requester: { _id: 'f2', fullName: 'Friend 2', stats: { level: 8 } },
          recipient: { _id: new Types.ObjectId(myId) },
        },
      ]),
    );
    const topFriends = await controller.getTopFriends({ user: { _id: myId } });
    expect(topFriends.map((f) => f.name)).toEqual(['Friend 2', 'Friend 1']);

    await service.addCurrency(myId, { gold: 25, diamond: 2 });
    expect(await service.addInventoryItems(myId, [])).toEqual([]);
    itemModel.find.mockReturnValueOnce(makeChain([{ _id: 'it1' }]));
    await expect(service.addInventoryItems(myId, ['it1'])).resolves.toHaveLength(1);

    const petId = new Types.ObjectId().toHexString();
    const eqUser: any = {
      inventory: [],
      equipped: {},
      equippedPet: null,
      save: jest.fn(),
    };
    userModel.findById.mockResolvedValueOnce(eqUser);
    itemModel.findById.mockResolvedValueOnce({ _id: petId, type: 'PET' });
    await expect(
      controller.equipItem({ user: { _id: myId } }, petId),
    ).rejects.toThrow('chưa sở hữu');

    eqUser.inventory = [new Types.ObjectId(petId)];
    userModel.findById
      .mockResolvedValueOnce(eqUser)
      .mockReturnValueOnce(makeChain({ equippedPet: { _id: petId, name: 'Fox' } }));
    itemModel.findById.mockResolvedValueOnce({ _id: petId, type: 'PET' });
    const equippedPet = await controller.equipItem(
      { user: { _id: myId } },
      petId,
    );
    expect(equippedPet).toEqual({ _id: petId, name: 'Fox' });

    userModel.findByIdAndUpdate.mockReturnValueOnce(
      makeChain({ equippedPet: null }),
    );
    await service.unequipPet(myId);

    userModel.findOne.mockReturnValueOnce(makeChain(null));
    await expect(controller.searchUser('nobody@sk.vn')).resolves.toBeNull();
    userModel.findOne.mockReturnValueOnce(makeChain({ email: 'an@sk.vn' }));
    await expect(controller.searchUser('an@sk.vn')).resolves.toMatchObject({
      email: 'an@sk.vn',
    });
  });

  it('tracks Gamification quests, prevents double reward claims, and unlocks achievement badges', async () => {
    const questModel = makeDocModel();
    const levelModel = makeDocModel();
    const achievementModel = makeDocModel();
    const progressModel = makeDocModel();
    const userBadgeModel = makeDocModel();
    const usersService = { addGift: jest.fn(), addXp: jest.fn() };
    const userModel = makeDocModel();
    const userProcessModel = makeDocModel();

    const service = new GamificationService(
      questModel,
      levelModel,
      achievementModel,
      progressModel,
      userBadgeModel,
      usersService as any,
      userModel,
      userProcessModel,
    );
    const ctrl = new GamificationController(service);

    await ctrl.createQuest({ title: 'Daily Login' });
    questModel.find.mockReturnValueOnce(makeChain([]));
    await ctrl.getQuests();
    questModel.findByIdAndUpdate.mockReturnValueOnce(makeChain({}));
    await ctrl.updateQuest('q1', {});
    questModel.findByIdAndDelete.mockReturnValueOnce(makeChain({}));
    await ctrl.deleteQuest('q1');

    await ctrl.createLevel({ level: 1 });
    levelModel.find.mockReturnValueOnce(makeChain([]));
    await ctrl.getLevels();
    levelModel.findByIdAndUpdate.mockReturnValueOnce(makeChain({}));
    await ctrl.updateLevel('lv1', {});
    levelModel.findByIdAndDelete.mockReturnValueOnce(makeChain({}));
    await ctrl.deleteLevel('lv1');

    await ctrl.createAchievement({ name: '100 XP' });
    achievementModel.find.mockReturnValueOnce(makeChain([]));
    await ctrl.getAchievements();
    achievementModel.findByIdAndUpdate.mockReturnValueOnce(makeChain({}));
    await ctrl.updateAchievement('a1', {});
    achievementModel.findByIdAndDelete.mockReturnValueOnce(makeChain({}));
    await ctrl.deleteAchievement('a1');

    const qid = new Types.ObjectId();
    questModel.find.mockReturnValueOnce(
      makeChain([
        {
          _id: qid,
          target: 3,
          toObject: () => ({ _id: qid, title: 'Play 3 games', target: 3 }),
        },
      ]),
    );
    progressModel.find.mockReturnValueOnce(
      makeChain([{ questId: qid.toString(), progress: 3, isClaimed: false }]),
    );
    const myQuests = await ctrl.getMyQuests({ user: { _id: 'u1' } });
    expect(myQuests[0].isCompleted).toBe(true);

    questModel.find.mockResolvedValueOnce([{ _id: qid }]);
    userModel.findById.mockResolvedValueOnce({
      stats: { currentXP: 250, streak: 7 },
    });
    userProcessModel.countDocuments.mockResolvedValueOnce(12);
    const ach1 = {
      _id: new Types.ObjectId(),
      name: 'XP Star',
      imageUrl: 'xp.png',
      criteria: { type: BadgeCriteriaType.TOTAL_XP, value: 200 },
      rewards: { gold: 100, diamond: 2 },
    };
    const ach2 = {
      _id: new Types.ObjectId(),
      name: 'Lesson Master',
      criteria: { type: BadgeCriteriaType.LESSONS_COMPLETED, value: 10 },
    };
    const ach3 = {
      _id: new Types.ObjectId(),
      name: '7-Day Streak',
      criteria: { type: BadgeCriteriaType.STREAK_DAYS, value: 7 },
    };
    achievementModel.find.mockReturnValueOnce(makeChain([ach1, ach2, ach3]));
    userBadgeModel.find.mockReturnValueOnce(makeChain([]));
    userBadgeModel.findOneAndUpdate
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({})
      .mockResolvedValueOnce(null);

    await ctrl.trackProgressTest({
      userId: 'u1',
      type: 'PRACTICE_GAME',
      amount: 1,
    });
    expect(userModel.updateOne).toHaveBeenCalledWith(
      { _id: 'u1' },
      { $inc: { 'stats.gold': 100, 'stats.diamond': 2 } },
    );

    questModel.findById.mockResolvedValueOnce(null);
    await expect(
      ctrl.claimReward('missing', { user: { _id: 'u1' } }),
    ).rejects.toThrow(NotFoundException);

    questModel.findById.mockResolvedValue({
      _id: qid,
      target: 3,
      rewards: { gold: 30, xp: 50 },
    });
    progressModel.findOneAndUpdate.mockResolvedValueOnce(null);
    progressModel.findOne.mockResolvedValueOnce({ isClaimed: true });
    await expect(
      ctrl.claimReward(qid.toString(), { user: { _id: 'u1' } }),
    ).rejects.toThrow('đã nhận thưởng rồi');

    progressModel.findOneAndUpdate.mockResolvedValueOnce(null);
    progressModel.findOne.mockResolvedValueOnce({ isClaimed: false, progress: 1 });
    await expect(
      ctrl.claimReward(qid.toString(), { user: { _id: 'u1' } }),
    ).rejects.toThrow('chưa hoàn thành');

    progressModel.findOneAndUpdate.mockResolvedValueOnce({ isClaimed: true });
    const claimed = await ctrl.claimReward(qid.toString(), {
      user: { _id: 'u1' },
    });
    expect(claimed.received).toEqual({ gold: 30, xp: 50 });
    expect(usersService.addGift).toHaveBeenCalledWith('u1', { gold: 30 });
    expect(usersService.addXp).toHaveBeenCalledWith('u1', 50);
  });

  it('enforces PermissionsGuard, RolesGuard, JwtStrategy, AuthService, and AuditInterceptor contracts', async () => {
    expect(classifyUserRole({ isSystem: true, name: 'Root' })).toBe('ADMIN');
    expect(classifyUserRole({ name: 'Content Editor' })).toBe('STAFF');
    expect(classifyUserRole('SUPER ADMIN')).toBe('ADMIN');
    expect(classifyUserRole('teacher')).toBe('TUTOR');
    expect(classifyUserRole('parent')).toBe('PARENT');
    expect(classifyUserRole(new Types.ObjectId().toHexString())).toBe('STAFF');
    expect(classifyUserRole(undefined)).toBe('STUDENT');
    expect(isAdminOrStaff({ role: 'STAFF' })).toBe(true);
    expect(isAdminOrStaff({ role: 'STUDENT' })).toBe(false);

    const roleReflector = { getAllAndOverride: jest.fn() } as unknown as Reflector;
    const rolesGuard = new RolesGuard(roleReflector);
    (roleReflector.getAllAndOverride as jest.Mock).mockReturnValueOnce([]);
    expect(rolesGuard.canActivate(makeCtx({}))).toBe(true);

    (roleReflector.getAllAndOverride as jest.Mock).mockReturnValue(['STAFF']);
    expect(() => rolesGuard.canActivate(makeCtx({}))).toThrow(
      UnauthorizedException,
    );
    expect(rolesGuard.canActivate(makeCtx({ user: { role: 'ADMIN' } }))).toBe(
      true,
    );
    expect(() =>
      rolesGuard.canActivate(makeCtx({ user: { role: 'STUDENT' } })),
    ).toThrow(ForbiddenException);
    expect(rolesGuard.canActivate(makeCtx({ user: { role: 'STAFF' } }))).toBe(
      true,
    );

    const permReflector = { getAllAndOverride: jest.fn() } as unknown as Reflector;
    const pUserModel = { findById: jest.fn() };
    const pRoleModel = { findById: jest.fn(), findOne: jest.fn() };
    const permGuard = new PermissionsGuard(
      permReflector,
      pUserModel as any,
      pRoleModel as any,
    );

    (permReflector.getAllAndOverride as jest.Mock).mockReturnValueOnce(undefined);
    await expect(permGuard.canActivate(makeCtx({}))).resolves.toBe(true);

    (permReflector.getAllAndOverride as jest.Mock).mockReturnValue([
      'COURSE_EDIT',
    ]);
    await expect(permGuard.canActivate(makeCtx({}))).resolves.toBe(false);

    pUserModel.findById.mockResolvedValueOnce({ role: '' });
    await expect(
      permGuard.canActivate(makeCtx({ user: { _id: 'u1' } })),
    ).rejects.toThrow(ForbiddenException);

    pUserModel.findById.mockResolvedValueOnce({ role: 'SUPER_ADMIN' });
    await expect(
      permGuard.canActivate(makeCtx({ user: { _id: 'u1' } })),
    ).resolves.toBe(true);

    const roleObjId = new Types.ObjectId().toHexString();
    pUserModel.findById.mockResolvedValueOnce({ role: roleObjId });
    pRoleModel.findById.mockResolvedValueOnce(null);
    await expect(
      permGuard.canActivate(makeCtx({ user: { _id: 'u1' } })),
    ).rejects.toThrow('Missing Role');

    pUserModel.findById.mockResolvedValueOnce({ role: 'CustomRole' });
    pRoleModel.findOne.mockResolvedValueOnce({
      name: 'CustomRole',
      permissions: ['OTHER_PERM'],
    });
    await expect(
      permGuard.canActivate(makeCtx({ user: { _id: 'u1' } })),
    ).rejects.toThrow('Missing Permissions');

    pUserModel.findById.mockResolvedValueOnce({ role: roleObjId });
    pRoleModel.findById.mockResolvedValueOnce({
      name: 'Editor',
      permissions: ['COURSE_EDIT'],
    });
    await expect(
      permGuard.canActivate(makeCtx({ user: { _id: 'u1' } })),
    ).resolves.toBe(true);

    const prevJwt = process.env.JWT_SECRET;
    process.env.JWT_SECRET = 'smartkids-unit-test-secret-2026';
    try {
      const strategyUsers = {
        findById: jest
          .fn()
          .mockResolvedValueOnce({ isActive: false })
          .mockResolvedValueOnce({ _id: 'u1', isActive: true }),
      };
      const strategy = new JwtStrategy(strategyUsers as any);
      await expect(strategy.validate({ sub: 'u1' })).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(strategy.validate({ sub: 'u1' })).resolves.toMatchObject({
        _id: 'u1',
      });
    } finally {
      process.env.JWT_SECRET = prevJwt;
    }

    const hashed = await bcrypt.hash('Pass@123', 4);
    const authSvc = new AuthService(
      {
        findByEmail: jest
          .fn()
          .mockResolvedValueOnce(null)
          .mockResolvedValue({
            _id: 'u1',
            email: 'a@sk.vn',
            role: 'STUDENT',
            password: hashed,
            toObject: () => ({
              _id: 'u1',
              email: 'a@sk.vn',
              password: hashed,
            }),
          }),
      } as any,
      new JwtService({ secret: 'smartkids-unit-test-secret-2026' }),
      { trackProgress: jest.fn().mockResolvedValue(undefined) } as any,
    );
    await expect(
      authSvc.login({ email: 'no@sk.vn', password: 'x' }),
    ).rejects.toThrow(UnauthorizedException);
    await expect(
      authSvc.login({ email: 'a@sk.vn', password: 'wrong' }),
    ).rejects.toThrow('Mật khẩu sai');
    const authRes = await authSvc.login({
      email: 'a@sk.vn',
      password: 'Pass@123',
    });
    expect('password' in authRes.user).toBe(false);
    expect(authRes.accessToken).toBeTruthy();

    const auditLogSpy = jest.fn();
    const auditReflector = {
      get: jest
        .fn()
        .mockReturnValueOnce(undefined)
        .mockReturnValueOnce({ action: 'UPDATE', module: 'USER' }),
    } as unknown as Reflector;
    const auditInterceptor = new AuditInterceptor(auditReflector, {
      log: auditLogSpy,
    } as any);

    await expect(
      lastValueFrom(
        auditInterceptor.intercept(makeCtx({}), {
          handle: () => of('passthrough'),
        }),
      ),
    ).resolves.toBe('passthrough');

    const wrappedPromise = await lastValueFrom(
      auditInterceptor.intercept(
        makeCtx({
          user: { _id: 'admin-1', fullName: 'Admin' },
          ip: '127.0.0.1',
          params: { id: 'u1' },
          body: { roleId: 'r2' },
        }),
        {
          handle: () =>
            of({
              oldData: { role: 'r1' },
              newData: { _id: 'u1', role: 'r2' },
              _isAuditWrapper: true,
            }),
        },
      ),
    );
    expect(await wrappedPromise).toEqual({ _id: 'u1', role: 'r2' });
    expect(auditLogSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        actorId: 'admin-1',
        action: 'UPDATE',
        module: 'USER',
        detail: { old: { role: 'r1' }, new: { _id: 'u1', role: 'r2' } },
      }),
    );
  });
});
