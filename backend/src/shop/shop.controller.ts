import { getActorId, type AuthenticatedRequest, type PayloadRecord } from 'src/common/interfaces/authenticated-request.interface';
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ShopService } from './shop.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';

@Controller('shop')
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  create(@Body() body: PayloadRecord) {
    return this.shopService.create(body);
  }

  @Get()
  findAll(@Query('type') type: string) {
    return this.shopService.findAll(type);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  update(@Param('id') id: string, @Body() body: PayloadRecord) {
    return this.shopService.update(id, body);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  remove(@Param('id') id: string) {
    return this.shopService.remove(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('buy')
  buy(@Req() req: AuthenticatedRequest, @Body('itemId') itemId: string) {
    return this.shopService.buyItem(getActorId(req), itemId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('equip')
  equip(@Req() req: AuthenticatedRequest, @Body('itemId') itemId: string) {
    return this.shopService.equipItem(getActorId(req), itemId);
  }
}
