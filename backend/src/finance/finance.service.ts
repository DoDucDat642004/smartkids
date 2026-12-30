import { type PayloadRecord } from 'src/common/interfaces/authenticated-request.interface';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Package,
  PackageDocument,
  Transaction,
  TransactionDocument,
  Subscription,
  SubscriptionDocument,
} from './entities/finance.entity';

@Injectable()
export class FinanceService {
  constructor(
    @InjectModel(Package.name) private packageModel: Model<PackageDocument>,
    @InjectModel(Transaction.name)
    private transactionModel: Model<TransactionDocument>,
    @InjectModel(Subscription.name)
    private subscriptionModel: Model<SubscriptionDocument>,
  ) {}

  async createPackage(data: PayloadRecord) {
    return new this.packageModel(data).save();
  }

  async getPackages(activeOnly = false) {
    const filter = activeOnly ? { isActive: true } : {};
    return this.packageModel.find(filter).exec();
  }

  async updatePackage(id: string, data: PayloadRecord) {
    return this.packageModel.findByIdAndUpdate(id, data, { new: true });
  }

  async deletePackage(id: string) {
    return this.packageModel.findByIdAndDelete(id);
  }

  async createTransaction(data: {
    userId: string;
    packageId: string;
    method?: string;
  }) {
    if (!data?.packageId) {
      throw new BadRequestException('packageId là bắt buộc');
    }

    const pack = await this.packageModel.findById(data.packageId);
    if (!pack || pack.isActive === false) {
      throw new NotFoundException('Gói học không tồn tại hoặc đã ngừng bán');
    }

    const allowedMethods = new Set(['BANK', 'MOMO', 'VNPAY', 'CASH']);
    const method =
      data.method && allowedMethods.has(String(data.method).toUpperCase())
        ? String(data.method).toUpperCase()
        : 'BANK';

    const trx = await new this.transactionModel({
      userId: data.userId,
      packageId: data.packageId,
      amount: pack.price,
      method,
      status: 'PENDING',
    }).save();

    return trx;
  }

  async confirmTransaction(transactionId: string) {
    const trx = await this.transactionModel.findOneAndUpdate(
      { _id: transactionId, status: 'PENDING' },
      { $set: { status: 'SUCCESS' } },
      { new: true },
    );

    if (!trx) {
      throw new BadRequestException(
        'Giao dịch không tồn tại hoặc đã được xác nhận trước đó',
      );
    }

    await this.activateSubscription(String(trx.userId), String(trx.packageId));
    return trx;
  }

  async getTransactions(userId?: string, includeAll = false) {
    const filter = includeAll || !userId ? {} : { userId };
    return this.transactionModel
      .find(filter)
      .sort({ createdAt: -1 })
      .populate('packageId', 'name')
      .exec();
  }

  async getSubscriptions() {
    return this.subscriptionModel
      .find()
      .populate('packageId', 'name')
      .sort({ endDate: -1 })
      .exec();
  }

  private async activateSubscription(userId: string, packageId: string) {
    const pack = await this.packageModel.findById(packageId);
    if (!pack) return;

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(startDate.getDate() + pack.duration);

    await this.subscriptionModel.updateMany(
      { userId, status: 'ACTIVE' },
      { status: 'CANCELED' },
    );

    await new this.subscriptionModel({
      userId,
      packageId,
      startDate,
      endDate,
      status: 'ACTIVE',
    }).save();
  }
}
