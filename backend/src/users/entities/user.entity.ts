import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Item } from 'src/shop/entities/item.entity';

export type UserDocument = User & Document;

// Tạo Sub-schema cho trang bị
@Schema({ _id: false })
export class EquippedItems {
  [key: string]: string | null | undefined;
  @Prop({ type: String, default: null }) hat?: string | null;
  @Prop({ type: String, default: null }) glasses?: string | null;
  @Prop({ type: String, default: null }) pet?: string | null;
  @Prop({ type: String, default: null }) skin?: string | null;
}

@Schema({ _id: false })
export class UserStats {
  @Prop({ default: 1 })
  level!: number;

  @Prop({ default: 0 })
  currentXP!: number;

  @Prop({ default: 100 }) // XP cần để lên cấp tiếp theo
  nextLevelXP!: number;

  @Prop({ default: 0 })
  gold!: number; // Tiền vàng (mua đồ)

  @Prop({ default: 0 })
  diamond!: number; // Kim cương (cao cấp)

  @Prop({ default: 0 })
  streak!: number; // Chuỗi ngày học liên tiếp

  @Prop({ type: Date, default: Date.now })
  lastLogin!: Date; // Để tính streak
}

@Schema({ _id: false })
export class LearningProgress {
  @Prop({ type: Types.ObjectId, ref: 'Course' }) // Link tới bảng Course (nếu có)
  courseId!: Types.ObjectId;

  @Prop({ default: 0 })
  completedLessons!: number; // Số bài đã học

  @Prop({ default: 0 })
  totalScore!: number; // Tổng điểm làm bài tập
}

@Schema({ timestamps: true }) // Tự động tạo createdAt, updatedAt
export class User {
  @Prop({ required: true, unique: true })
  email!: string;

  @Prop({ required: true })
  password!: string; // Lưu hash (đã mã hóa), KHÔNG lưu plain text

  @Prop({ required: true })
  fullName!: string;

  @Prop({ default: 'STUDENT' })
  role!: string;

  @Prop({ default: 'https://i.pravatar.cc/150?img=1' }) // Avatar mặc định
  avatar!: string;

  @Prop({ unique: true })
  studentId!: string; // Mã định danh ngắn (VD: SK123456) dùng để kết bạn/tạo QR

  @Prop()
  phoneNumber?: string; // Tùy chọn cho phụ huynh

  @Prop({ type: UserStats, default: () => ({}) })
  stats!: UserStats;

  @Prop({ type: [LearningProgress], default: [] })
  progress!: LearningProgress[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  friends!: Types.ObjectId[]; // Danh sách ID bạn bè

  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }], default: [] })
  friendRequests!: Types.ObjectId[]; // Lời mời kết bạn đang chờ

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Item' }], default: [] })
  inventory!: Types.ObjectId[];

  @Prop({ default: true })
  isActive!: boolean;

  // Mới: Đồ đang mặc
  @Prop({ type: EquippedItems, default: () => ({}) })
  equipped!: EquippedItems;

  @Prop({ type: Types.ObjectId, ref: 'Item', default: null })
  equippedPet!: Item | Types.ObjectId | null;

  createdAt?: Date;
  updatedAt?: Date;
}

// Schema Learner (Học viên)
@Schema()
export class Learner {
  @Prop({ required: true }) name!: string; // Bé Na
  @Prop() avatar!: string;
  @Prop() age!: number;

  // Link tới tài khoản cha mẹ
  @Prop({ type: Types.ObjectId, ref: 'User' })
  parentId!: User;

  @Prop({ default: 0 }) xp!: number;
  @Prop({ default: 0 }) gold!: number;
  @Prop({ default: 1 }) level!: number;
}

export const UserSchema = SchemaFactory.createForClass(User);

UserSchema.index({ email: 1 });
UserSchema.index({ studentId: 1 });
