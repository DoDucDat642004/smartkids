import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { PracticeService } from './practice.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';

@Controller('practice')
export class PracticeController {
  constructor(private readonly practiceService: PracticeService) {}

  @Post('questions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  create(@Body() body: any) {
    return this.practiceService.create(body);
  }

  @Get('questions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  findAll(@Query() query: any) {
    return this.practiceService.findAll(query);
  }

  @Put('questions/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  update(@Param('id') id: string, @Body() body: any) {
    return this.practiceService.update(id, body);
  }

  @Delete('questions/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  remove(@Param('id') id: string) {
    return this.practiceService.remove(id);
  }

  @Get('topics/:type')
  @UseGuards(JwtAuthGuard)
  getTopics(@Param('type') type: string) {
    return this.practiceService.getTopics(type);
  }

  @Get('play/:type')
  @UseGuards(JwtAuthGuard)
  getGame(@Param('type') type: string, @Query('topic') topic: string) {
    return this.practiceService.getGameQuestions(type, topic);
  }

  @Get('stats')
  @UseGuards(JwtAuthGuard)
  getUserStats(@Req() req: any) {
    return this.practiceService.getUserStats(req.user._id);
  }

  @Post('complete')
  @UseGuards(JwtAuthGuard)
  async completeGame(@Req() req: any, @Body() body: any) {
    return this.practiceService.completePractice(req.user._id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Get('leaderboard/:gameType')
  async getLeaderboard(@Param('gameType') gameType: string) {
    return this.practiceService.getLeaderboard(gameType);
  }
}
