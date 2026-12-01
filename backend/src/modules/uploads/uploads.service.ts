import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EntityType, Upload, UploadType } from '../../database/entities';
import { promises as fs } from 'fs';
import { basename, resolve, sep } from 'path';

@Injectable()
export class UploadsService {
  constructor(
    @InjectRepository(Upload)
    private uploadRepository: Repository<Upload>,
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
}
