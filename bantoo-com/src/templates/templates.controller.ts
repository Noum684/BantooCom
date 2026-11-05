import {
  Body, Controller, Delete, Get, Param, Patch, Post, Req,
  UseGuards, UseInterceptors, UploadedFile, BadRequestException,
} from '@nestjs/common';
import { Request } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { TemplatesService } from './templates.service';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

type AuthReq = Request & { user: { userId: string } };

const ALLOWED_IMAGE_TYPES = /\.(jpg|jpeg|png|webp|gif)$/i;

@Controller('templates')
@UseGuards(JwtAuthGuard)
export class TemplatesController {
  constructor(private templatesService: TemplatesService) { }

  @Post()
  create(@Req() req: AuthReq, @Body() body: CreateTemplateDto) {
    return this.templatesService.create(req.user.userId, body);
  }

  @Get()
  findAll(@Req() req: AuthReq) {
    return this.templatesService.findAllByUser(req.user.userId);
  }

  @Get(':id')
  findOne(@Req() req: AuthReq, @Param('id') id: string) {
    return this.templatesService.findOne(req.user.userId, id);
  }

  @Patch(':id')
  update(@Req() req: AuthReq, @Param('id') id: string, @Body() body: UpdateTemplateDto) {
    return this.templatesService.update(req.user.userId, id, body);
  }

  @Delete(':id')
  remove(@Req() req: AuthReq, @Param('id') id: string) {
    return this.templatesService.remove(req.user.userId, id);
  }

  /**
   * Upload d'image pour template WhatsApp.
   * Retourne le chemin relatif à stocker comme imageUrl.
   * POST /templates/upload-image  (multipart/form-data, champ "file")
   */
  @Post('upload-image')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/templates',
        filename: (req, file, cb) => {
          const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${unique}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        // Extension ET type MIME déclaré doivent correspondre à une image (le nosniff de helmet évite l'exécution côté navigateur).
        if (!ALLOWED_IMAGE_TYPES.test(file.originalname) || !/^image\/(jpe?g|png|webp|gif)$/i.test(file.mimetype)) {
          return cb(new BadRequestException('Seules les images sont autorisées (jpg, png, webp, gif)'), false);
        }
        cb(null, true);
      },
      limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
    }),
  )
  uploadImage(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Aucun fichier reçu');
    return { imageUrl: `/uploads/templates/${file.filename}` };
  }
}
