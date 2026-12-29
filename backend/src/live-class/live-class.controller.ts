import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
  Query,
  UnauthorizedException,
  Put,
  Delete,
  NotFoundException,
} from '@nestjs/common';
import { LiveClassService } from './live-class.service';
import { LiveService } from 'src/live/live.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard, isAdminOrStaff } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';

@Controller('classes')
export class LiveClassController {
  constructor(
    private readonly liveClassService: LiveClassService,
    private readonly liveService: LiveService,
  ) {}

  @Get('public')
  async getPublicClasses(@Query('search') _search: string) {
    return this.liveClassService.findAllAdmin();
  }

  @Get('admin/all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF', 'TUTOR')
  async getAllClassesAdmin() {
    return this.liveClassService.findAllAdmin();
  }

  @UseGuards(JwtAuthGuard)
  @Get('my-enrollments')
  async getMyClasses(@Request() req: any) {
    return this.liveClassService.getMyClasses(req.user.userId || req.user._id);
  }

  @Get('admin/calendar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF', 'TUTOR')
  getCalendarEvents() {
    return this.liveClassService.getAllSessionsForCalendar();
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async getClassDetail(@Param('id') id: string) {
    return this.liveClassService.findOne(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  async updateClass(@Param('id') id: string, @Body() body: any) {
    return this.liveClassService.update(id, body);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  async deleteClass(@Param('id') id: string) {
    return this.liveClassService.remove(id);
  }

  @Put(':id/sync')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  async syncContent(@Param('id') id: string) {
    return this.liveClassService.syncContent(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/enroll')
  async enrollClass(@Request() req: any, @Param('id') classId: string) {
    return this.liveClassService.addStudent(
      classId,
      req.user.userId || req.user._id,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/join')
  async joinClassRoom(@Request() req: any, @Param('id') classId: string) {
    const userId = req.user._id.toString();

    const liveClass = await this.liveClassService.findOne(classId);
    if (!liveClass) throw new NotFoundException('Lớp không tồn tại');

    const isStudent = liveClass.students.some(
      (s: any) => s.toString() === userId,
    );
    const tutorId = liveClass.tutorId as any;
    const isTutor =
      tutorId?._id?.toString() === userId || tutorId?.toString() === userId;

    if (!isStudent && !isTutor && !isAdminOrStaff(req.user)) {
      throw new UnauthorizedException('Bạn không thuộc lớp học này');
    }

    return this.liveService.createRoomToken(
      { _id: userId, name: req.user.fullName },
      classId,
    );
  }

  @Put(':id/schedule/:lessonId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF', 'TUTOR')
  async updateSchedule(
    @Param('id') classId: string,
    @Param('lessonId') lessonId: string,
    @Body() body: any,
  ) {
    return this.liveClassService.updateSession(classId, lessonId, body);
  }

  @Post(':id/students')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  async addStudent(
    @Param('id') classId: string,
    @Body('studentId') studentId: string,
  ) {
    return this.liveClassService.addStudent(classId, studentId);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  async createClass(@Body() dto: any) {
    return this.liveClassService.create(dto);
  }
}
