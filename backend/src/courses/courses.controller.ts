import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Req,
  Patch,
} from '@nestjs/common';
import { CoursesService } from './courses.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';

@Controller('courses')
export class CoursesController {
  constructor(private readonly coursesService: CoursesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  createCourse(@Body() body: any) {
    return this.coursesService.createCourse(body);
  }

  @Get()
  findAllCourses() {
    return this.coursesService.findAllCourses();
  }

  @Patch(':courseId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  updateCourse(@Param('courseId') courseId: string, @Body() body: any) {
    return this.coursesService.updateCourse(courseId, body);
  }

  @Delete(':courseId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  deleteCourse(@Param('courseId') courseId: string) {
    return this.coursesService.deleteCourse(courseId);
  }

  @Post(':id/units')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  addUnit(
    @Param('id') courseId: string,
    @Body() body: { title: string; videoUrl?: string },
  ) {
    return this.coursesService.createUnit(courseId, body);
  }

  @Post('units/:unitId/lessons')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  addLesson(
    @Param('unitId') unitId: string,
    @Body()
    body: {
      title: string;
      videoUrl?: string;
      type?: string;
      description?: string;
      materials?: string[];
    },
  ) {
    return this.coursesService.createLesson(unitId, body);
  }

  @Patch('lessons/:lessonId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  updateLesson(@Param('lessonId') lessonId: string, @Body() body: any) {
    return this.coursesService.updateLessonInfo(lessonId, body);
  }

  @Patch('units/:unitId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  updateUnit(@Param('unitId') unitId: string, @Body() body: any) {
    return this.coursesService.updateUnit(unitId, body);
  }

  @Delete('units/:unitId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  deleteUnit(@Param('unitId') unitId: string) {
    return this.coursesService.deleteUnit(unitId);
  }

  @Put('lessons/:lessonId/content')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  updateContent(
    @Param('lessonId') lessonId: string,
    @Body('activities') activities: any[],
  ) {
    return this.coursesService.updateLessonContent(lessonId, activities);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/tree')
  getCourseTree(@Param('id') id: string, @Req() req: any) {
    return this.coursesService.getCourseTree(id, req.user._id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('lessons/:id/complete')
  completeLesson(@Param('id') lessonId: string, @Req() req: any) {
    return this.coursesService.completeLesson(req.user._id, lessonId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('lessons/:id')
  getLessonDetail(@Param('id') id: string) {
    return this.coursesService.getLessonDetail(id);
  }

  @Delete('lessons/:lessonId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN', 'STAFF')
  deleteLesson(@Param('lessonId') lessonId: string) {
    return this.coursesService.deleteLesson(lessonId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('lessons/:id/exam/submit')
  async submitExam(
    @Param('id') lessonId: string,
    @Body() body: { score: number },
    @Req() req: any,
  ) {
    return this.coursesService.submitExamResult(
      req.user._id,
      lessonId,
      body.score,
    );
  }
}
