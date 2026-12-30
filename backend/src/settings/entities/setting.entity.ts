import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class SystemSetting extends Document {
  @Prop({ default: 'SmartKids' }) appName!: string;
  @Prop() appLogo!: string;
  @Prop() supportEmail!: string;
  @Prop() supportPhone!: string;

  @Prop() minIosVersion!: string; // VD: 1.0.5 (Nếu thấp hơn -> Bắt update)
  @Prop() minAndroidVersion!: string;
  @Prop() iosStoreLink!: string;
  @Prop() androidStoreLink!: string;

  @Prop({ default: false }) maintenanceMode!: boolean; // Bật bảo trì toàn hệ thống
  @Prop() maintenanceMessage!: string; // "Hệ thống đang nâng cấp, vui lòng quay lại sau 15p"

  @Prop() facebookUrl!: string;
  @Prop() youtubeUrl!: string;
  @Prop() defaultSeoTitle!: string;
  @Prop() defaultSeoDesc!: string;

  @Prop() firebaseConfig!: string;
  @Prop() gaMeasurementId!: string; // Google Analytics
}

export const SystemSettingSchema = SchemaFactory.createForClass(SystemSetting);
