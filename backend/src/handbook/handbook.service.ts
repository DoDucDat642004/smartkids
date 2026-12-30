import { type PayloadRecord } from 'src/common/interfaces/authenticated-request.interface';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { HydratedDocument, Model } from 'mongoose';
import { HandbookItem, Rarity } from './entities/handbook-item.entity';
import { UserHandbook } from './entities/user-handbook.entity';
import { User, UserDocument } from 'src/users/entities/user.entity';

export const MYSTERY_BOX_GOLD_COST = 100;

@Injectable()
export class HandbookService {
  constructor(
    @InjectModel(HandbookItem.name)
    private handbookItemModel: Model<HydratedDocument<HandbookItem>>,
    @InjectModel(UserHandbook.name)
    private userHandbookModel: Model<UserHandbook>,
    @InjectModel(User.name)
    private userModel: Model<UserDocument>,
  ) {}

  async createItem(dto: PayloadRecord) {
    return new this.handbookItemModel(dto).save();
  }

  async findAllItems() {
    return this.handbookItemModel.find().sort({ createdAt: -1 }).exec();
  }

  async deleteItem(id: string) {
    return this.handbookItemModel.findByIdAndDelete(id);
  }

  async getMyCollection(userId: string) {
    let collection = await this.userHandbookModel.findOne({ userId });
    if (!collection) {
      collection = await new this.userHandbookModel({
        userId,
        items: [],
      }).save();
    }
    return collection;
  }

  async openMysteryBox(userId: string) {
    const allItems = await this.handbookItemModel.find().exec();
    if (allItems.length === 0) {
      throw new NotFoundException('Chưa có vật phẩm nào trong hệ thống');
    }

    const paidUser = await this.userModel.findOneAndUpdate(
      { _id: userId, 'stats.gold': { $gte: MYSTERY_BOX_GOLD_COST } },
      { $inc: { 'stats.gold': -MYSTERY_BOX_GOLD_COST } },
      { new: true },
    );

    if (!paidUser) {
      throw new BadRequestException(
        `Bạn cần ít nhất ${MYSTERY_BOX_GOLD_COST} vàng để mở hộp quà bí ẩn!`,
      );
    }

    const rarityWeights = {
      [Rarity.COMMON]: 60,
      [Rarity.RARE]: 25,
      [Rarity.EPIC]: 10,
      [Rarity.LEGENDARY]: 5,
    };

    const pool: HydratedDocument<HandbookItem>[] = [];
    allItems.forEach((item) => {
      const weight = rarityWeights[item.rarity] || 10;
      for (let i = 0; i < weight; i++) {
        pool.push(item);
      }
    });

    const randomIndex = Math.floor(Math.random() * pool.length);
    const selectedItem = pool[randomIndex];

    await this.userHandbookModel.findOneAndUpdate(
      { userId },
      {
        $addToSet: { items: selectedItem._id },
        $setOnInsert: { userId },
      },
      { upsert: true, new: true },
    );

    return selectedItem;
  }

  async addItemsToUser(userId: string, itemIds: string[]) {
    if (!itemIds || itemIds.length === 0) return [];

    await this.userHandbookModel.updateOne(
      { userId },
      {
        $addToSet: { items: { $each: itemIds } },
        $setOnInsert: { userId },
      },
      { upsert: true },
    );

    return this.handbookItemModel.find({ _id: { $in: itemIds } }).exec();
  }
}
