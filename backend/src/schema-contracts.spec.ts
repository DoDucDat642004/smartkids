import { LessonSchema } from './courses/entities/lesson.entity';
import { UserMilestoneSchema } from './courses/entities/user-milestone.entity';
import { PracticeQuestionSchema } from './practice/entities/practice-question.entity';
import { FriendshipSchema } from './friends/entities/friendship.entity';
import { HandbookItemSchema } from './handbook/entities/handbook-item.entity';
import { QuestionSchema } from './questions/entities/question.entity';
import { QuestSchema } from './gamification/entities/quest.entity';
import { AchievementSchema } from './gamification/entities/achievement.entity';

describe('Mongoose enum schema contracts', () => {
  it.each([
    ['Lesson.type', () => LessonSchema.path('type')],
    ['UserMilestone.type', () => UserMilestoneSchema.path('type')],
    ['PracticeQuestion.type', () => PracticeQuestionSchema.path('type')],
    ['Friendship.status', () => FriendshipSchema.path('status')],
    ['HandbookItem.type', () => HandbookItemSchema.path('type')],
    ['HandbookItem.rarity', () => HandbookItemSchema.path('rarity')],
    ['Question.type', () => QuestionSchema.path('type')],
    ['Question.difficulty', () => QuestionSchema.path('difficulty')],
    ['Quest.type', () => QuestSchema.path('type')],
    ['Achievement.tier', () => AchievementSchema.path('tier')],
  ] as const)('registers %s as a string enum', (_label, readPath) => {
    expect(readPath()).toMatchObject({ instance: 'String', options: { enum: expect.anything() } });
  });
});
