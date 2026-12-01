import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Page, UserRole } from '../../database/entities';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';

@Injectable()
export class PagesService {
  constructor(@InjectRepository(Page) private readonly pages: Repository<Page>) {}

  async create(dto: CreatePageDto) {
    const slug = dto.slug.trim().toLowerCase();
    if (await this.pages.findOneBy({ slug })) {
      throw new ConflictException('Page slug already exists');
    }
    return this.pages.save(this.pages.create({ ...dto, slug }));
  }

  findAll() {
    return this.pages.find({ order: { title: 'ASC' } });
  }

  async findOne(id: string) {
    const page = await this.pages.findOneBy({ _id: id });
    if (!page) throw new NotFoundException('Page not found');
    return page;
  }

  async update(id: string, dto: UpdatePageDto) {
    const page = await this.findOne(id);
    if (dto.slug) {
      const slug = dto.slug.trim().toLowerCase();
      const duplicate = await this.pages.findOneBy({ slug });
      if (duplicate && duplicate._id !== id) {
        throw new ConflictException('Page slug already exists');
      }
      dto.slug = slug;
    }
    await this.pages.update({ _id: id }, dto);
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.pages.delete({ _id: (await this.findOne(id))._id });
    return { message: 'Page deleted' };
  }

  async canAccess(slug: string, user: { _id: string; role: string }) {
    if (!slug?.trim()) throw new NotFoundException('Page not found');
    const page = await this.pages.findOneBy({ slug });
    if (!page || !page.is_access_restricted) return { allowed: true };
    const allowed =
      page.access_roles?.includes(user.role as UserRole) ||
      page.access_user_ids?.includes(user._id);
    return { allowed: Boolean(allowed) };
  }

  async accessPolicy(slug: string) {
    if (!slug?.trim()) throw new NotFoundException('Page not found');
    const page = await this.pages.findOneBy({ slug });
    return { restricted: Boolean(page?.is_access_restricted) };
  }

  findBySlug(slug: string) {
    if (!slug?.trim()) throw new NotFoundException('Page not found');
    return this.pages.findOneBy({ slug });
  }
}
