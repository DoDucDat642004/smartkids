import { type QueryParams } from 'src/common/interfaces/authenticated-request.interface';
import { escapeRegex } from 'src/common/utils/regex.util';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuditLog, AuditLogDocument } from './entities/audit.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectModel(AuditLog.name) private auditModel: Model<AuditLogDocument>,
  ) {}

  async log(data: {
    actorId: string;
    actorName: string;
    action: string;
    module: string;
    target: string;
    description?: string;
    ip?: string;
    detail?: Record<string, unknown>;
  }) {
    const newLog = new this.auditModel(data);
    newLog.save().catch((err) => console.error('Audit Error:', err));
  }

  async findAll(query: QueryParams) {
    const { page = 1, limit = 20, module, search } = query;
    const filter: Record<string, unknown> = {};

    if (module && module !== 'ALL') filter.module = module;
    if (search) {
      filter.$or = [
        { actorName: { $regex: escapeRegex(String(search)), $options: 'i' } },
        { target: { $regex: escapeRegex(String(search)), $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [data, total] = await Promise.all([
      this.auditModel
        .find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit))
        .exec(),
      this.auditModel.countDocuments(filter),
    ]);

    return { data, total, page, limit };
  }
}
