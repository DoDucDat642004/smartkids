import { getActorId, type AuthenticatedRequest, type PayloadRecord } from 'src/common/interfaces/authenticated-request.interface';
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
  async getMyClasses(@Request() req: AuthenticatedRequest) {
    return this.liveClassService.getMyClasses(getActorId(req));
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
  async updateClass(@Param('id') id: string, @Body() body: PayloadRecord) {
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
  async enrollClass(@Request() req: AuthenticatedRequest, @Param('id') classId: string) {
    return this.liveClassService.addStudent(
      classId,
      getActorId(req),
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/join')
  async joinClassRoom(@Request() req: AuthenticatedRequest, @Param('id') classId: string) {
    const userId = getActorId(req);

    const liveClass = await this.liveClassService.findOne(classId);
    if (!liveClass) throw new NotFoundException('Lớp không tồn tại');

    const isStudent = liveClass.students.some(
      (s) => String(typeof s === 'object' && s !== null && '_id' in s ? (s as { _id: unknown })._id : s) === userId,
    );
    const tutorObj = liveClass.tutorId;
    const tutorId = typeof tutorObj === 'object' && tutorObj !== null && '_id' in tutorObj ? (tutorObj as { _id: { toString(): string } }) : { _id: { toString: () => String(tutorObj) }, toString: () => String(tutorObj) };
    const isTutor =
      tutorId?._id?.toString() === userId || tutorId?.toString() === userId;

    if (!isStudent && !isTutor && !isAdminOrStaff(req.user)) {
      throw new UnauthorizedException('Bạn không thuộc lớp học này');
    }

    return this.liveService.createRoomToken(
      { _id: userId, name: req.user?.fullName || '' },
      classId,
    );
  }

  @Put(':id/schedule/:lessonId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF', 'TUTOR')
  async updateSchedule(
    @Param('id') classId: string,
    @Param('lessonId') lessonId: string,
    @Body() body: PayloadRecord,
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
  async createClass(@Body() dto: PayloadRecord) {
    return this.liveClassService.create(dto);
  }
}
