import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type QuestionType =
  | 'MULTIPLE_CHOICE'
  | 'FILL_IN_BLANK'
  | 'PRONUNCIATION'
  | 'MATCHING'
  | 'VOCAB';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface VocabConfig {
  word: string;
  meaning: string;
  partOfSpeech?: string; // noun, verb...
  image?: string;
  audio?: string;
  example?: string;
}

@Schema({ timestamps: true })
export class Question extends Document {
  @Prop({ required: true })
  content!: string;

  @Prop()
  audioUrl?: string;

  @Prop({
    required: true,
    type: String,
    enum: [
      'MULTIPLE_CHOICE',
      'FILL_IN_BLANK',
      'PRONUNCIATION',
      'MATCHING',
      'VOCAB',
    ],
  })
  type!: QuestionType;

  @Prop({ type: String, default: 'EASY', enum: ['EASY', 'MEDIUM', 'HARD'] })
  difficulty!: Difficulty;

  @Prop([String])
  tags!: string[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  config!: Record<string, unknown>;

  @Prop({ default: 0 }) rewardGold!: number;
  @Prop({ default: 0 }) rewardXP!: number;
}

export const QuestionSchema = SchemaFactory.createForClass(Question);
