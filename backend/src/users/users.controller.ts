import { getActorId, type AuthenticatedRequest, type QueryParams, type PayloadRecord } from 'src/common/interfaces/authenticated-request.interface';
import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Put,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { AuditLog } from 'src/audit/decorators/audit.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  findAll(@Query() query: QueryParams) {
    return this.usersService.findAll(query);
  }

  @Get('search')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF', 'TUTOR')
  async searchUser(@Query('email') email: string) {
    return this.usersService.searchForAddStudent(email);
  }

  @Post('equip')
  async equipItem(@Req() req: AuthenticatedRequest, @Body('itemId') itemId: string) {
    return this.usersService.equipItem(getActorId(req), itemId);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  updateStatus(@Param('id') id: string, @Body('isActive') isActive: boolean) {
    return this.usersService.updateStatus(id, isActive);
  }

  @Patch(':id/gift')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  addGift(
    @Param('id') id: string,
    @Body() rewards: { gold?: number; diamond?: number },
  ) {
    return this.usersService.addGift(id, rewards);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  @AuditLog({ action: 'CREATE', module: 'USER' })
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Post('tutors')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  @AuditLog({ action: 'CREATE', module: 'USER' })
  createTutor(@Body() createUserDto: CreateUserDto) {
    return this.usersService.createTutor({ ...createUserDto });
  }

  @Get('staffs')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  getStaffs() {
    return this.usersService.getStaffs();
  }

  @Post('staffs')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @AuditLog({ action: 'CREATE', module: 'USER' })
  createStaff(@Body() body: PayloadRecord) {
    return this.usersService.createStaff(body);
  }

  @Put(':id/role')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @AuditLog({ action: 'UPDATE', module: 'USER' })
  updateRole(@Param('id') id: string, @Body('roleId') roleId: string) {
    return this.usersService.updateRole(id, roleId);
  }

  @Delete(':id/delete')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @AuditLog({ action: 'DELETE', module: 'USER' })
  deleteUser(@Param('id') id: string) {
    return this.usersService.deleteUser(id);
  }

  @Get('profile')
  getProfile(@Req() req: AuthenticatedRequest) {
    return this.usersService.getProfile(getActorId(req));
  }

  @Get('friends/top')
  getTopFriends(@Req() req: AuthenticatedRequest) {
    return this.usersService.getTopFriends(getActorId(req));
  }

  @Get('leaderboard')
  async getLeaderboard() {
    return this.usersService.getLeaderboard();
  }
}
