import { type QueryParams, type PayloadRecord } from 'src/common/interfaces/authenticated-request.interface';
import { escapeRegex } from 'src/common/utils/regex.util';
import { Injectable, NotFoundException } from '@nestjs/common';
import { Question } from './entities/question.entity';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';

@Injectable()
export class QuestionsService {
  constructor(
    @InjectModel(Question.name) private questionModel: Model<Question>,
  ) {}

  async create(createQuestionDto: PayloadRecord): Promise<Question> {
    const newQuestion = new this.questionModel(createQuestionDto);
    return newQuestion.save();
  }

  async findAll(query: QueryParams): Promise<Question[]> {
    const filter: Record<string, unknown> = {};

    if (query.type) filter.type = query.type;
    if (query.difficulty) filter.difficulty = query.difficulty;
    if (query.search) {
      filter.content = { $regex: escapeRegex(String(query.search)), $options: 'i' }; // Tìm gần đúng
    }

    return this.questionModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string): Promise<Question> {
    const question = await this.questionModel.findById(id).exec();
    if (!question) throw new NotFoundException('Question not found');
    return question;
  }

  async update(id: string, updateQuestionDto: PayloadRecord) {
    return this.questionModel
      .findByIdAndUpdate(id, updateQuestionDto, { new: true })
      .exec();
  }

  async remove(id: string): Promise<unknown> {
    return this.questionModel.findByIdAndDelete(id).exec();
  }
}
