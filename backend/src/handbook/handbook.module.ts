import { Module } from '@nestjs/common';
import { HandbookService } from './handbook.service';
import { HandbookController } from './handbook.controller';
import {
  HandbookItem,
  HandbookItemSchema,
} from './entities/handbook-item.entity';
import { MongooseModule } from '@nestjs/mongoose';
import {
  UserHandbook,
  UserHandbookSchema,
} from './entities/user-handbook.entity';
import { User, UserSchema } from 'src/users/entities/user.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: HandbookItem.name, schema: HandbookItemSchema },
      { name: UserHandbook.name, schema: UserHandbookSchema },
      { name: User.name, schema: UserSchema },
    ]),
  ],
  controllers: [HandbookController],
  providers: [HandbookService],
  exports: [HandbookService],
})
export class HandbookModule {}
