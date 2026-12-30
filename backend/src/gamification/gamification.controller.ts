import { getActorId, type AuthenticatedRequest, type PayloadRecord } from 'src/common/interfaces/authenticated-request.interface';
import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  UseGuards,
  Req,
} from '@nestjs/common';
import { GamificationService } from './gamification.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';

@Controller('gamification')
export class GamificationController {
  constructor(private readonly gamificationService: GamificationService) {}

  @Post('quests')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  createQuest(@Body() body: PayloadRecord) {
    return this.gamificationService.createQuest(body);
  }

  @Get('quests')
  getQuests() {
    return this.gamificationService.getQuests();
  }

  @Put('quests/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  updateQuest(@Param('id') id: string, @Body() body: PayloadRecord) {
    return this.gamificationService.updateQuest(id, body);
  }

  @Delete('quests/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  deleteQuest(@Param('id') id: string) {
    return this.gamificationService.deleteQuest(id);
  }

  @Post('levels')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  createLevel(@Body() body: PayloadRecord) {
    return this.gamificationService.createLevel(body);
  }

  @Get('levels')
  getLevels() {
    return this.gamificationService.getLevels();
  }

  @Put('levels/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  updateLevel(@Param('id') id: string, @Body() body: PayloadRecord) {
    return this.gamificationService.updateLevel(id, body);
  }

  @Delete('levels/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  deleteLevel(@Param('id') id: string) {
    return this.gamificationService.deleteLevel(id);
  }

  @Post('achievements')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  createAchievement(@Body() body: PayloadRecord) {
    return this.gamificationService.createAchievement(body);
  }

  @Get('achievements')
  getAchievements() {
    return this.gamificationService.getAchievements();
  }

  @Put('achievements/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  updateAchievement(@Param('id') id: string, @Body() body: PayloadRecord) {
    return this.gamificationService.updateAchievement(id, body);
  }

  @Delete('achievements/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  deleteAchievement(@Param('id') id: string) {
    return this.gamificationService.deleteAchievement(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('quests/me')
  getMyQuests(@Req() req: AuthenticatedRequest) {
    return this.gamificationService.getMyQuests(getActorId(req));
  }

  @UseGuards(JwtAuthGuard)
  @Post('quests/:id/claim')
  claimReward(@Param('id') questId: string, @Req() req: AuthenticatedRequest) {
    return this.gamificationService.claimReward(getActorId(req), questId);
  }

  @Post('track-test')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  trackProgressTest(
    @Body() body: { userId: string; type: string; amount: number },
  ) {
    return this.gamificationService.trackProgress(
      body.userId,
      body.type,
      body.amount,
    );
  }
}
