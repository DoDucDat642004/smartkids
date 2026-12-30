import { type PayloadRecord } from 'src/common/interfaces/authenticated-request.interface';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BlogPost, PostCategory } from './entities/post.entity';
import slugify from 'slugify';

function isPostCategory(value: string): value is PostCategory {
  return Object.values<string>(PostCategory).includes(value);
}

@Injectable()
export class PostsService {
  constructor(@InjectModel(BlogPost.name) private postModel: Model<BlogPost>) {}

  async create(createPostDto: PayloadRecord, userId: string) {

    const slug =
      slugify(String(createPostDto.title ?? ''), { lower: true, strict: true }) +
      '-' +
      Date.now();

    const newPost = new this.postModel({
      ...createPostDto,
      slug,
      author: userId,
    });

    return newPost.save();
  }

  // Lấy danh sách
  async findAll(category?: string) {
    if (category && category !== 'ALL' && !isPostCategory(category)) {
      return [];
    }
    const filter: { isPublished: boolean; category?: PostCategory } = {
      isPublished: true,
    };
    if (category && category !== 'ALL' && isPostCategory(category)) {
      filter.category = category;
    }

    return this.postModel
      .find(filter)
      .populate('author', 'fullName avatar')
      .sort({ createdAt: -1 }) // Bài mới nhất lên đầu
      .exec();
  }

  // Lấy chi tiết bằng Slug (để URL đẹp)
  async findBySlug(slug: string) {
    const post = await this.postModel
      .findOneAndUpdate(
        { slug },
        { $inc: { views: 1 } }, // Tăng view khi xem
        { new: true },
      )
      .populate('author', 'fullName avatar');

    if (!post) throw new NotFoundException('Bài viết không tồn tại');
    return post;
  }

  async findAllAdmin() {
    return this.postModel
      .find() // Không lọc isPublished
      .populate('author', 'fullName email')
      .sort({ createdAt: -1 })
      .exec();
  }

  async update(id: string, updateData: PayloadRecord) {

    return this.postModel.findByIdAndUpdate(id, updateData, { new: true });
  }

  async remove(id: string) {
    return this.postModel.findByIdAndDelete(id);
  }
}
