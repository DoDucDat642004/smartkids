import { type PayloadRecord } from 'src/common/interfaces/authenticated-request.interface';
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CategoryService } from './category.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';

@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  create(@Body() body: PayloadRecord) {
    return this.categoryService.create(body);
  }

  @Get()
  findAll(@Query('type') type: string) {
    return this.categoryService.findAll(type);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.categoryService.findOne(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  remove(@Param('id') id: string) {
    return this.categoryService.delete(id);
  }

  @Post(':id/videos')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  addVideo(@Param('id') id: string, @Body('mediaId') mediaId: string) {
    return this.categoryService.addVideo(id, mediaId);
  }

  @Delete(':id/videos/:mediaId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  removeVideo(@Param('id') id: string, @Param('mediaId') mediaId: string) {
    return this.categoryService.removeVideo(id, mediaId);
  }
}
