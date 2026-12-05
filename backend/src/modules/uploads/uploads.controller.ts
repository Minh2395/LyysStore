import {
  Controller,
  BadRequestException,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  UploadedFile,
  UploadedFiles,
  Req,
  Body,
  UseInterceptors,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { randomUUID } from 'crypto';

import { UploadsService } from './uploads.service';
import { EntityType } from '../../database/entities';
import { Roles } from '../../decorator/customize';
import { UserRole } from '../../database/entities';
import { RolesGuard } from '../../auth/passport/roles.guard';

const imageStorage = diskStorage({
  destination: './uploads',
  filename: (_req, file, callback) => {
    callback(
      null,
      `${randomUUID()}${extname(file.originalname).toLowerCase()}`,
    );
  },
});
const imageFileFilter = (
  _req: Express.Request,
  file: Express.Multer.File,
  callback: (error: Error | null, acceptFile: boolean) => void,
) => {
  const allowedExtensions = new Set(['.jpg', '.jpeg', '.png', '.gif', '.webp']);
  if (
    !file.mimetype.startsWith('image/') ||
    !allowedExtensions.has(extname(file.originalname).toLowerCase())
  ) {
    callback(
      new BadRequestException('Only supported image files are allowed'),
      false,
    );
    return;
  }
  callback(null, true);
};

@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  findAll() {
    return this.uploadsService.findAll();
  }

  @Get('profile')
  @UseGuards(RolesGuard)
  @Roles(UserRole.USER)
  findProfileImages(@Req() req: any) {
    return this.uploadsService.findProfileImages(req.user._id);
  }

  @Post('profile')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: imageStorage,
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: imageFileFilter,
    }),
  )
  @UseGuards(RolesGuard)
  @Roles(UserRole.USER)
  addProfileImage(@UploadedFile() file: Express.Multer.File, @Req() req: any) {
    if (!file) throw new BadRequestException('No image uploaded');
    return this.uploadsService.addProfileImage(file, req.user._id);
  }

  @Patch('profile/:id')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: imageStorage,
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: imageFileFilter,
    }),
  )
  @UseGuards(RolesGuard)
  @Roles(UserRole.USER)
  replaceProfileImage(
    @Param('id') imageId: string,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: any,
  ) {
    if (!file) throw new BadRequestException('No replacement image uploaded');
    return this.uploadsService.replaceProfileImage(imageId, file, req.user._id);
  }

  @Delete('profile/:id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.USER)
  deleteProfileImage(@Param('id') imageId: string, @Req() req: any) {
    return this.uploadsService.deleteProfileImage(imageId, req.user._id);
  }

  @Post('file')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: imageStorage,
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: imageFileFilter,
    }),
  )
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  uploadFile(@UploadedFile() file: Express.Multer.File, @Req() req: any) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    return this.uploadsService.saveFiles(
      [file],
      req.user._id,
      EntityType.SYSTEM,
      req.user._id,
    );
  }

  @Post('files')
  @UseInterceptors(
    FilesInterceptor('files', 50, {
      storage: imageStorage,
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: imageFileFilter,
    }),
  )
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  async uploadFiles(
    @UploadedFiles() files: Express.Multer.File[],
    @Req() req: any,
    @Body()
    fields: {
      entity_type?: string;
      entity_id?: string;
      page_id?: string;
      route?: string;
      slot_key?: string;
    },
  ) {
    if (!files?.length) throw new BadRequestException('No files uploaded');
    if (
      fields.entity_type &&
      !Object.values(EntityType).includes(fields.entity_type as EntityType)
    ) {
      await this.uploadsService.discardUploadedFiles(files);
      throw new BadRequestException('Invalid upload entity type');
    }
    const entityType = (fields.entity_type as EntityType) || EntityType.SYSTEM;
    const entityId = fields.entity_id || req.user._id;
    if (!/^[a-f\d]{24}$/i.test(entityId)) {
      await this.uploadsService.discardUploadedFiles(files);
      throw new BadRequestException('Invalid upload entity id');
    }
    const hasPlacementFields = Boolean(
      fields.page_id || fields.route || fields.slot_key,
    );
    let isRouteTarget = false;
    if (entityType === EntityType.PAGE) {
      try {
        isRouteTarget = await this.uploadsService.hasPageRoute(entityId);
      } catch (error) {
        await this.uploadsService.discardUploadedFiles(files);
        throw error;
      }
    }
    if (hasPlacementFields || isRouteTarget) {
      if (
        entityType !== EntityType.PAGE ||
        !fields.page_id ||
        !fields.route ||
        !fields.slot_key ||
        fields.page_id !== entityId
      ) {
        await this.uploadsService.discardUploadedFiles(files);
        throw new BadRequestException(
          'Page image placements require matching page_id, route, and slot_key fields',
        );
      }

      return this.uploadsService.savePagePlacementFiles(
        files,
        req.user._id,
        fields.page_id,
        fields.route,
        fields.slot_key,
      );
    }

    return this.uploadsService.saveFiles(
      files,
      req.user._id,
      entityType,
      entityId,
    );
  }
}
