import { CreateBookingDto } from '../booking/dto/create-booking.dto';
import {
  getActorId,
  type AuthenticatedRequest,
  type PayloadRecord,
} from 'src/common/interfaces/authenticated-request.interface';
import {
  Controller,
  Get,
  Param,
  UseGuards,
  Request,
  Post,
  Body,
  UnauthorizedException,
} from '@nestjs/common';
import { LiveService } from './live.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { BookingService } from 'src/booking/booking.service';
import { RolesService } from 'src/roles/roles.service';

@Controller('live')
export class LiveController {
  constructor(
    private readonly liveService: LiveService,
    private readonly bookingService: BookingService,
    private readonly rolesService: RolesService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get('join/:bookingId')
  async joinClass(
    @Request() req: AuthenticatedRequest,
    @Param('bookingId') bookingId: string,
  ) {
    const user = req.user;
    const userIdStr = getActorId(req);
    if (!user || !userIdStr) {
      throw new UnauthorizedException('Chưa xác thực người dùng');
    }

    const booking = await this.bookingService.findById(bookingId);
    if (!booking) throw new UnauthorizedException('Lớp học không tồn tại');

    const isStudent = booking.students.some((s) => s.toString() === userIdStr);
    const isTutor = booking.tutor.toString() === userIdStr;

    let isAdmin = false;
    if (user.role) {
      try {
        const roleData = await this.rolesService.findById(user.role);
        if (roleData && roleData.name?.toUpperCase() === 'ADMIN') {
          isAdmin = true;
        }
      } catch (e: unknown) {
        console.error(
          'Lỗi check role:',
          e instanceof Error ? e.message : String(e),
        );
      }
    }

    if (!isStudent && !isTutor && !isAdmin) {
      throw new UnauthorizedException('Bạn không có quyền tham gia.');
    }

    return this.liveService.createRoomToken(
      {
        _id: userIdStr,
        name: user.fullName || user.email || 'Student',
      },
      bookingId,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Post('book')
  async bookSession(
    @Request() req: AuthenticatedRequest,
    @Body() body: Partial<CreateBookingDto> & PayloadRecord,
  ) {
    const userIdStr = getActorId(req);
    return this.bookingService.create(userIdStr, body as CreateBookingDto);
  }
}
