import {
  Controller,
  Get,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CommunityService } from './community.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';

@Controller('community')
export class CommunityController {
  constructor(private readonly communityService: CommunityService) {}

  @Get('posts')
  getPosts(@Query('status') status: string = 'APPROVED') {
    return this.communityService.getPosts(status);
  }

  @Patch('posts/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  updatePostStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.communityService.updatePostStatus(id, status);
  }

  @Patch('posts/:id/like')
  @UseGuards(JwtAuthGuard)
  updatePostLike(@Param('id') id: string, @Query('liked') liked: boolean) {
    return this.communityService.updatePostLike(id, liked);
  }

  @Patch('posts/:id/feature')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  toggleFeature(@Param('id') id: string) {
    return this.communityService.toggleFeature(id);
  }

  @Delete('posts/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  deletePost(@Param('id') id: string) {
    return this.communityService.deletePost(id);
  }

  @Get('reports')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  getReports(@Query('status') status: string = 'OPEN') {
    return this.communityService.getReports(status);
  }

  @Patch('reports/:id/resolve')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  resolveReport(
    @Param('id') id: string,
    @Body('action') action: 'RESOLVED' | 'DISMISSED',
  ) {
    return this.communityService.resolveReport(id, action);
  }
}
