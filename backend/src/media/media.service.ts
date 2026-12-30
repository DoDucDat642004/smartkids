import { type QueryParams, type PayloadRecord } from 'src/common/interfaces/authenticated-request.interface';
import { escapeRegex } from 'src/common/utils/regex.util';
import { Injectable } from '@nestjs/common';
import { CreateMediaDto } from './dto/create-media.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Media } from './entities/media.entity';
import { Model } from 'mongoose';

@Injectable()
export class MediaService {
  constructor(@InjectModel(Media.name) private mediaModel: Model<Media>) {}
  async create(createMediaDto: CreateMediaDto): Promise<Media> {
    const newMedia = new this.mediaModel(createMediaDto);
    return newMedia.save();
  }

  async findAll(query: QueryParams): Promise<Media[]> {
    const filter: Record<string, unknown> = {};

    if (query.type && query.type !== 'ALL') {
      filter.type = query.type;
    }

    if (query.search) {
      filter.title = { $regex: escapeRegex(String(query.search)), $options: 'i' };
    }

    return this.mediaModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async update(id: string, updateMediaDto: PayloadRecord) {
    return this.mediaModel
      .findByIdAndUpdate(id, updateMediaDto, { new: true })
      .exec();
  }

  async remove(id: string) {
    return this.mediaModel.findByIdAndDelete(id).exec();
  }
}
