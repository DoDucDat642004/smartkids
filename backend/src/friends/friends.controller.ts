import {
  getActorId,
  type AuthenticatedRequest,
} from 'src/common/interfaces/authenticated-request.interface';
import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Body,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { FriendsService } from './friends.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@Controller('friends')
@UseGuards(JwtAuthGuard)
export class FriendsController {
  constructor(private readonly friendsService: FriendsService) {}

  @Get()
  getFriends(@Req() req: AuthenticatedRequest) {
    return this.friendsService.getFriends(getActorId(req));
  }

  @Get('requests')
  getRequests(@Req() req: AuthenticatedRequest) {
    return this.friendsService.getRequests(getActorId(req));
  }

  @Post('request')
  sendRequest(
    @Req() req: AuthenticatedRequest,
    @Body('friendId') friendId: string,
  ) {
    return this.friendsService.sendRequest(getActorId(req), friendId);
  }

  @Patch('accept/:id')
  acceptRequest(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.friendsService.acceptRequest(id, getActorId(req));
  }

  @Delete('reject/:id')
  rejectRequest(@Param('id') id: string) {
    return this.friendsService.rejectRequest(id);
  }

  @Delete(':friendId')
  removeFriend(
    @Req() req: AuthenticatedRequest,
    @Param('friendId') friendId: string,
  ) {
    return this.friendsService.removeFriend(getActorId(req), friendId);
  }
}
