import {
  Controller,
  Get,
  Post,
  Body,
  Delete,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { HandbookService } from './handbook.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';

@Controller('handbook')
export class HandbookController {
  constructor(private readonly handbookService: HandbookService) {}

  @Post('items')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  create(@Body() body: any) {
    return this.handbookService.createItem(body);
  }

  @Get('items')
  findAll() {
    return this.handbookService.findAllItems();
  }

  @Delete('items/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  remove(@Param('id') id: string) {
    return this.handbookService.deleteItem(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-collection')
  getMyCollection(@Req() req: any) {
    return this.handbookService.getMyCollection(req.user._id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('open-box')
  openBox(@Req() req: any) {
    return this.handbookService.openMysteryBox(req.user._id);
  }
}
