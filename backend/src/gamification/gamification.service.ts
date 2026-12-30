import { type PayloadRecord } from 'src/common/interfaces/authenticated-request.interface';
import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Quest, QuestDocument } from './entities/quest.entity';
import { LevelConfig, LevelConfigDocument } from './entities/level.entity';
import {
  Achievement,
  AchievementDocument,
  BadgeCriteriaType,
} from './entities/achievement.entity';
import {
  UserQuestProgress,
  UserQuestProgressDocument,
} from './entities/user-quest-progress.entity';
import { UserBadge, UserBadgeDocument } from './entities/user-badge.entity';
import { UsersService } from 'src/users/users.service';
import { User, UserDocument } from 'src/users/entities/user.entity';
import {
  UserProcess,
  UserProcessDocument,
} from 'src/courses/entities/user-process.entity';

@Injectable()
export class GamificationService {
  constructor(
    @InjectModel(Quest.name) private questModel: Model<QuestDocument>,
    @InjectModel(LevelConfig.name)
    private levelModel: Model<LevelConfigDocument>,
    @InjectModel(Achievement.name)
    private achievementModel: Model<AchievementDocument>,
    @InjectModel(UserQuestProgress.name)
    private progressModel: Model<UserQuestProgressDocument>,
    @InjectModel(UserBadge.name)
    private userBadgeModel: Model<UserBadgeDocument>,
    @Inject(forwardRef(() => UsersService))
    private usersService: UsersService,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(UserProcess.name)
    private userProcessModel: Model<UserProcessDocument>,
  ) {}

  async createQuest(data: PayloadRecord) {
    return new this.questModel(data).save();
  }
  async getQuests() {
    return this.questModel.find().exec();
  }
  async updateQuest(id: string, data: PayloadRecord) {
    return this.questModel.findByIdAndUpdate(id, data, { new: true }).exec();
  }
  async deleteQuest(id: string) {
    return this.questModel.findByIdAndDelete(id).exec();
  }

  async createLevel(data: PayloadRecord) {
    return new this.levelModel(data).save();
  }
  async getLevels() {
    return this.levelModel.find().sort({ level: 1 }).exec();
  }
  async updateLevel(id: string, data: PayloadRecord) {
    return this.levelModel.findByIdAndUpdate(id, data, { new: true }).exec();
  }
  async deleteLevel(id: string) {
    return this.levelModel.findByIdAndDelete(id).exec();
  }

  async createAchievement(data: PayloadRecord) {
    return new this.achievementModel(data).save();
  }
  async getAchievements() {
    return this.achievementModel.find().exec();
  }
  async updateAchievement(id: string, data: PayloadRecord) {
    return this.achievementModel
      .findByIdAndUpdate(id, data, { new: true })
      .exec();
  }
  async deleteAchievement(id: string) {
    return this.achievementModel.findByIdAndDelete(id).exec();
  }

  async getMyQuests(userId: string) {
    const today = new Date().toISOString().split('T')[0];
    const quests = await this.questModel.find({ isActive: true }).exec();
    const progressLogs = await this.progressModel
      .find({ userId, trackingDate: today })
      .exec();

    return quests.map((quest) => {
      const log = progressLogs.find((p) => p.questId === quest._id.toString());
      return {
        ...quest.toObject(),
        progress: log ? log.progress : 0,
        isClaimed: log ? log.isClaimed : false,
        isCompleted: log ? log.progress >= quest.target : false,
      };
    });
  }

  async trackProgress(userId: string, type: string, amount: number = 1) {
    const today = new Date().toISOString().split('T')[0];
    const relevantQuests = await this.questModel.find({ type, isActive: true });

    for (const quest of relevantQuests) {
      await this.progressModel.findOneAndUpdate(
        { userId, questId: quest._id.toString(), trackingDate: today },
        {
          $setOnInsert: { isClaimed: false },
          $inc: { progress: amount },
        },
        { upsert: true, new: true },
      );
    }

    await this.checkAndUnlockAchievements(userId);
  }

  async claimReward(userId: string, questId: string) {
    const today = new Date().toISOString().split('T')[0];
    const quest = await this.questModel.findById(questId);
    if (!quest) throw new NotFoundException('Nhiệm vụ không tồn tại');

    const claimedLog = await this.progressModel.findOneAndUpdate(
      {
        userId,
        questId,
        trackingDate: today,
        isClaimed: false,
        progress: { $gte: quest.target },
      },
      { $set: { isClaimed: true } },
      { new: true },
    );

    if (!claimedLog) {
      const existing = await this.progressModel.findOne({
        userId,
        questId,
        trackingDate: today,
      });
      if (existing?.isClaimed) {
        throw new BadRequestException('Bạn đã nhận thưởng rồi!');
      }
      throw new BadRequestException('Bạn chưa hoàn thành nhiệm vụ này!');
    }

    const { gold = 0, xp = 0 } = quest.rewards || {};
    if (gold > 0) {
      await this.usersService.addGift(userId, { gold });
    }
    if (xp > 0) {
      await this.usersService.addXp(userId, xp);
    }

    return {
      message: 'Nhận thưởng thành công!',
      received: quest.rewards,
    };
  }

  async checkAndUnlockAchievements(userId: string) {
    const userIdStr = String(userId);
    const user = await this.userModel.findById(userIdStr);
    if (!user) return;

    const completedLessonsCount = await this.userProcessModel.countDocuments({
      userId: userIdStr,
      isCompleted: true,
    });

    const allAchievements = await this.achievementModel.find().exec();
    const ownedBadges = await this.userBadgeModel
      .find({ userId: userIdStr })
      .exec();
    const ownedBadgeIds = new Set(ownedBadges.map((b) => b.achievementId));

    for (const achievement of allAchievements) {
      const achIdStr = achievement._id.toString();
      if (ownedBadgeIds.has(achIdStr)) continue;

      let isUnlocked = false;
      switch (achievement.criteria?.type) {
        case BadgeCriteriaType.TOTAL_XP:
          isUnlocked = (user.stats?.currentXP || 0) >= achievement.criteria.value;
          break;
        case BadgeCriteriaType.LESSONS_COMPLETED:
          isUnlocked = completedLessonsCount >= achievement.criteria.value;
          break;
        case BadgeCriteriaType.STREAK_DAYS:
          isUnlocked = (user.stats?.streak || 0) >= achievement.criteria.value;
          break;
      }

      if (isUnlocked) {
        await this.unlockBadge(userIdStr, achievement);
      }
    }
  }

  private async unlockBadge(userId: string, achievement: AchievementDocument) {
    const achievementId = achievement._id.toString();
    const priorBadge = await this.userBadgeModel.findOneAndUpdate(
      { userId, achievementId },
      {
        $setOnInsert: {
          userId,
          achievementId,
          name: achievement.name,
          imageUrl: achievement.imageUrl,
          isUnlocked: true,
        },
      },
      { upsert: true, new: false },
    );

    if (!priorBadge && achievement.rewards) {
      const gold = achievement.rewards.gold || 0;
      const diamond = achievement.rewards.diamond || 0;
      if (gold > 0 || diamond > 0) {
        await this.userModel.updateOne(
          { _id: userId },
          {
            $inc: {
              'stats.gold': gold,
              'stats.diamond': diamond,
            },
          },
        );
      }
    }
  }
}
