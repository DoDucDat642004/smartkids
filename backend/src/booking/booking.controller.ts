import { type AuthenticatedRequest, type QueryParams } from 'src/common/interfaces/authenticated-request.interface';
import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { BookingService } from './booking.service';
import { CreateBookingDto, UpdateRecordingDto } from './dto/create-booking.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard, isAdminOrStaff } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';

@Controller('booking')
@UseGuards(JwtAuthGuard)
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Post('create-class')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF', 'TUTOR')
  create(@Body() body: CreateBookingDto) {
    return this.bookingService.createClass(body);
  }

  @Get('list')
  findAll(@Query() query: QueryParams, @Req() req: AuthenticatedRequest) {
    const admin = isAdminOrStaff(req?.user);
    return this.bookingService.findAll(query, admin);
  }

  @Put(':id/add-student')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF', 'TUTOR')
  addStudent(@Param('id') id: string, @Body('studentId') studentId: string) {
    return this.bookingService.addStudent(id, studentId);
  }

  @Put(':id/recording')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF', 'TUTOR')
  updateRecording(
    @Param('id') id: string,
    @Body() dto: UpdateRecordingDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.bookingService.updateRecording(id, dto.url, req?.user);
  }
}
