import { type PayloadRecord } from 'src/common/interfaces/authenticated-request.interface';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  VideoCategory,
  VideoCategoryDocument,
} from './entities/video-category.entity';

@Injectable()
export class CategoryService {
  constructor(
    @InjectModel(VideoCategory.name)
    private catModel: Model<VideoCategoryDocument>,
  ) {}

  async create(data: PayloadRecord) {
    return new this.catModel(data).save();
  }

  async findAll(type?: string) {
    let filter: { type?: VideoCategory['type'] } = {};
    if (type && type !== 'ALL') {
      if (type !== 'cartoon' && type !== 'music' && type !== 'story') return [];
      filter = { type };
    }
    return this.catModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async findOne(id: string) {
    return this.catModel.findById(id).populate('videos').exec();
  }

  async addVideo(categoryId: string, mediaId: string) {
    return this.catModel
      .findByIdAndUpdate(
        categoryId,
        { $addToSet: { videos: mediaId } }, // $addToSet để không trùng video
        { new: true },
      )
      .populate('videos');
  }

  async removeVideo(categoryId: string, mediaId: string) {
    return this.catModel
      .findByIdAndUpdate(
        categoryId,
        { $pull: { videos: mediaId } }, // $pull để xóa
        { new: true },
      )
      .populate('videos');
  }

  async delete(id: string) {
    return this.catModel.findByIdAndDelete(id);
  }
}
