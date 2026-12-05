import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import {
  EntityType,
  PageImagePlacement,
  PageRoute,
  Upload,
  UploadType,
} from '../../database/entities';
import { normalizePageImageRoute } from '../pages/page-image-route';
import { promises as fs } from 'fs';
import { basename, resolve, sep } from 'path';

@Injectable()
export class UploadsService {
  constructor(
    @InjectRepository(Upload)
    private uploadRepository: Repository<Upload>,
    @InjectRepository(PageRoute)
    private pageRouteRepository: Repository<PageRoute>,
    private readonly dataSource: DataSource,
  ) {}

  async findAll() {
    return this.uploadRepository.find();
  }

  async saveFiles(
    files: Express.Multer.File[],
    uploadedBy: string,
    entityType: EntityType,
    entityId: string,
  ) {
    const records = files.map((file) =>
      this.uploadRepository.create({
        url: `/uploads/${file.filename}`,
        type: UploadType.IMAGE,
        size: file.size,
        entity_type: entityType,
        entity_id: entityId,
        uploaded_by: uploadedBy,
      }),
    );
    return this.uploadRepository.save(records);
  }

  async savePagePlacementFiles(
    files: Express.Multer.File[],
    uploadedBy: string,
    pageId: string,
    route: string,
    slotKey: string,
  ) {
    try {
      const normalizedRoute = normalizePageImageRoute(route);
      const normalizedSlotKey = slotKey.trim().toLowerCase();
      if (
        !/^[a-f\d]{24}$/i.test(pageId) ||
        normalizedRoute.length > 512 ||
        !/^[a-z0-9][a-z0-9_-]{0,63}$/.test(normalizedSlotKey)
      ) {
        throw new BadRequestException('Invalid page image placement');
      }

      const pageRoute = await this.pageRouteRepository.findOneBy({
        _id: pageId,
        route_path: normalizedRoute,
      });
      if (!pageRoute) {
        throw new NotFoundException('Page route not found');
      }

      return await this.dataSource.transaction(async (manager) => {
        const uploads = manager.getRepository(Upload);
        const placements = manager.getRepository(PageImagePlacement);
        const records = files.map((file) =>
          uploads.create({
            url: `/uploads/${file.filename}`,
            type: UploadType.IMAGE,
            size: file.size,
            entity_type: EntityType.PAGE,
            entity_id: pageId,
            uploaded_by: uploadedBy,
          }),
        );
        const savedRecords = await uploads.save(records);
        const firstImage = savedRecords[0];
        if (!firstImage) {
          throw new BadRequestException('No images uploaded');
        }

        const existing = await placements.findOneBy({
          page_id: pageId,
          slot_key: normalizedSlotKey,
        });
        const placement = placements.create({
          ...existing,
          page_id: pageId,
          route: normalizedRoute,
          slot_key: normalizedSlotKey,
          image_url: firstImage.url,
          is_active: true,
        });
        await placements.save(placement);
        return savedRecords;
      });
    } catch (error) {
      await this.removeUploadedFiles(files);
      throw error;
    }
  }

  hasPageRoute(pageId: string) {
    return this.pageRouteRepository.existsBy({ _id: pageId });
  }

  discardUploadedFiles(files: Express.Multer.File[]) {
    return this.removeUploadedFiles(files);
  }

  findProfileImages(userId: string) {
    return this.uploadRepository.find({
      where: {
        entity_type: EntityType.USER,
        entity_id: userId,
        uploaded_by: userId,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async addProfileImage(file: Express.Multer.File, userId: string) {
    const [image] = await this.saveFiles(
      [file],
      userId,
      EntityType.USER,
      userId,
    );
    return image;
  }

  async replaceProfileImage(
    imageId: string,
    file: Express.Multer.File,
    userId: string,
  ) {
    const existing = await this.findOwnedProfileImage(imageId, userId);
    const replacement = await this.addProfileImage(file, userId);

    try {
      await this.removeImageFile(existing.url);
      await this.uploadRepository.delete({ _id: existing._id });
    } catch (error) {
      await this.uploadRepository.delete({ _id: replacement._id });
      await this.removeImageFile(replacement.url);
      throw error;
    }

    return replacement;
  }

  async deleteProfileImage(imageId: string, userId: string) {
    const image = await this.findOwnedProfileImage(imageId, userId);
    await this.removeImageFile(image.url);
    await this.uploadRepository.delete({ _id: image._id });
    return { _id: image._id };
  }

  private async findOwnedProfileImage(imageId: string, userId: string) {
    const image = await this.uploadRepository.findOneBy({
      _id: imageId,
      entity_type: EntityType.USER,
      entity_id: userId,
      uploaded_by: userId,
    });
    if (!image) throw new NotFoundException('Profile image not found');
    return image;
  }

  private async removeImageFile(url: string) {
    const fileName = basename(url);
    if (url !== `/uploads/${fileName}`) {
      throw new Error('Unsupported profile image storage path');
    }

    const uploadRoot = resolve(process.cwd(), 'uploads');
    const filePath = resolve(uploadRoot, fileName);
    if (!filePath.startsWith(`${uploadRoot}${sep}`)) {
      throw new Error('Invalid profile image storage path');
    }

    try {
      await fs.unlink(filePath);
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'ENOENT'
      ) {
        return;
      }
      throw error;
    }
  }

  private async removeUploadedFiles(files: Express.Multer.File[]) {
    const uploadRoot = resolve(process.cwd(), 'uploads');
    await Promise.all(
      files.map(async (file) => {
        const filePath = resolve(uploadRoot, basename(file.filename));
        if (!filePath.startsWith(`${uploadRoot}${sep}`)) {
          throw new Error('Invalid uploaded image storage path');
        }
        try {
          await fs.unlink(filePath);
        } catch (error) {
          if (
            typeof error === 'object' &&
            error !== null &&
            'code' in error &&
            error.code === 'ENOENT'
          ) {
            return;
          }
          throw error;
        }
      }),
    );
  }
}
