import { type PayloadRecord } from 'src/common/interfaces/authenticated-request.interface';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Item, ItemDocument } from './entities/item.entity';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from 'src/users/entities/user.entity';

@Injectable()
export class ShopService {
  constructor(
    @InjectModel(Item.name) private itemModel: Model<ItemDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async create(data: PayloadRecord): Promise<Item> {
    const newItem = new this.itemModel(data);
    return newItem.save();
  }

  async findAll(type?: string): Promise<Item[]> {
    let filter: { type?: Item['type'] } = {};
    if (type && type !== 'ALL') {
      if (type !== 'PET' && type !== 'SKIN' && type !== 'CONSUMABLE') return [];
      filter = { type };
    }
    return this.itemModel.find(filter).sort({ createdAt: -1 }).exec();
  }

  async update(id: string, data: PayloadRecord): Promise<Item> {
    const updatedItem = await this.itemModel
      .findByIdAndUpdate(id, data, { new: true })
      .exec();
    if (!updatedItem) throw new NotFoundException('Item not found');
    return updatedItem;
  }

  async remove(id: string): Promise<unknown> {
    return this.itemModel.findByIdAndDelete(id).exec();
  }

  async buyItem(userId: string, itemId: string) {
    if (!Types.ObjectId.isValid(itemId)) {
      throw new BadRequestException('ID vật phẩm không hợp lệ');
    }

    const item = await this.itemModel.findById(itemId);
    if (!item) throw new NotFoundException('Item not found');

    const currency = item.currency === 'DIAMOND' ? 'diamond' : 'gold';
    const balanceField = `stats.${currency}`;
    const itemObjectId = new Types.ObjectId(itemId);

    const updatedUser = await this.userModel.findOneAndUpdate(
      {
        _id: userId,
        inventory: { $ne: itemObjectId },
        [balanceField]: { $gte: item.price },
      },
      {
        $inc: { [balanceField]: -item.price },
        $addToSet: { inventory: itemObjectId },
      },
      { new: true },
    );

    if (!updatedUser) {
      const existingUser = await this.userModel.findById(userId);
      if (!existingUser) throw new NotFoundException('User not found');

      const isOwned = (existingUser.inventory || []).some(
        (id) => id.toString() === itemId,
      );
      if (isOwned) {
        throw new BadRequestException('Bạn đã sở hữu vật phẩm này rồi!');
      }
      throw new BadRequestException(`Bạn không đủ ${currency}!`);
    }

    return {
      message: 'Mua thành công!',
      newBalance: updatedUser.stats,
      inventory: updatedUser.inventory,
    };
  }

  async equipItem(userId: string, itemId: string) {
    const user = await this.userModel.findById(userId);
    const item = await this.itemModel.findById(itemId);

    if (!user || !item) throw new NotFoundException('Not found');

    const isOwned = user.inventory.some((id) => id.toString() === itemId);
    if (!isOwned) {
      throw new BadRequestException('Bạn chưa sở hữu vật phẩm này!');
    }

    const slot = item.type.toLowerCase();
    if (user.equipped[slot] === itemId) {
      user.equipped[slot] = null;
    } else {
      user.equipped[slot] = itemId;
    }

    if (item.type === 'PET') {
      const currentPetId = user.equippedPet
        ? user.equippedPet.toString()
        : null;
      user.equippedPet = (
        currentPetId === itemId ? null : new Types.ObjectId(itemId)
      ) as unknown as Item;
    }

    await user.save();

    return {
      message: 'Cập nhật trang bị thành công',
      equipped: user.equipped,
      equippedPet: user.equippedPet,
    };
  }
}
