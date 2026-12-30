import { type AuthenticatedRequest } from 'src/common/interfaces/authenticated-request.interface';
import {
  BadRequestException,
  Controller,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { randomBytes } from 'crypto';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

const SAFE_EXTENSION_RE =
  /^\.(jpg|jpeg|png|gif|webp|mp4|mp3|wav|pdf|doc|docx|ppt|pptx|xls|xlsx)$/i;

@Controller('files')
@UseGuards(JwtAuthGuard)
export class FilesController {
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (_req, file, cb) => {
          const randomName = randomBytes(16).toString('hex');
          const safeExt = extname(file.originalname || '').toLowerCase();
          return cb(null, `${randomName}${safeExt}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        const ext = extname(file.originalname || '').toLowerCase();
        if (!SAFE_EXTENSION_RE.test(ext)) {
          return cb(
            new BadRequestException(
              'File không hợp lệ! (Chỉ hỗ trợ: Ảnh raster, Video, Audio, PDF, Office)',
            ),
            false,
          );
        }
        cb(null, true);
      },
      limits: { fileSize: 25 * 1024 * 1024 },
    }),
  )
  uploadFile(@UploadedFile() file: Express.Multer.File, @Req() req: AuthenticatedRequest) {
    if (!file) {
      throw new BadRequestException(
        'File không tồn tại hoặc định dạng bị từ chối!',
      );
    }

    const ext = extname(file.originalname || '').toLowerCase();
    if (!SAFE_EXTENSION_RE.test(ext)) {
      throw new BadRequestException('Định dạng file bị từ chối!');
    }

    const protocol = req?.protocol || 'http';
    const host = typeof req?.get === 'function' ? req.get('host') : 'localhost:4000';
    const fullUrl = `${protocol}://${host}/uploads/${file.filename}`;

    return {
      url: fullUrl,
      filename: file.filename,
      mimetype: file.mimetype,
      size: file.size,
    };
  }
}
