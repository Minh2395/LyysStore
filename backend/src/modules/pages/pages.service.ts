import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Page,
  PageImagePlacement,
  PageRoute,
  UserRole,
} from '../../database/entities';
import { CreatePageDto } from './dto/create-page.dto';
import { CreatePageRouteDto } from './dto/create-page-route.dto';
import { UpdatePageDto } from './dto/update-page.dto';
import { UpdatePageRouteDto } from './dto/update-page-route.dto';
import { normalizePageImageRoute } from './page-image-route';

function normalizeRoutePath(routePath: string) {
  const trimmed = routePath.trim().toLowerCase();
  if (!trimmed.startsWith('/')) {
    throw new BadRequestException('Route path must start with /');
  }
  return trimmed === '/' ? '/' : trimmed.replace(/\/+$/, '');
}

@Injectable()
export class PagesService {
  constructor(
    @InjectRepository(Page) private readonly pages: Repository<Page>,
    @InjectRepository(PageRoute)
    private readonly pageRoutes: Repository<PageRoute>,
    @InjectRepository(PageImagePlacement)
    private readonly pageImagePlacements: Repository<PageImagePlacement>,
  ) {}

  async create(dto: CreatePageDto) {
    const slug = dto.slug.trim().toLowerCase();
    if (await this.pages.findOneBy({ slug })) {
      throw new ConflictException('Page slug already exists');
    }
    return this.pages.save(this.pages.create({ ...dto, slug }));
  }

  findAll() {
    return this.pages.find({
      where: { is_system_route: false },
      order: { title: 'ASC' },
    });
  }

  async findOne(id: string) {
    const page = await this.pages.findOneBy({ _id: id });
    if (!page || page.is_system_route) {
      throw new NotFoundException('Page not found');
    }
    return page;
  }

  async update(id: string, dto: UpdatePageDto) {
    await this.findOne(id);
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
    const page = await this.findOne(id);
    await this.pages.delete({ _id: page._id });
    return { message: 'Page deleted' };
  }

  findAllRoutes() {
    return this.pageRoutes.find({ order: { title: 'ASC' } });
  }

  async findImagePlacement(routePath: string, slotKey: string) {
    const route = normalizePageImageRoute(routePath);
    const slot = slotKey.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9_-]{0,63}$/.test(slot)) {
      throw new BadRequestException('Invalid image placement slot');
    }

    const pageRoute = await this.pageRoutes.findOneBy({ route_path: route });
    if (!pageRoute) return null;

    return this.pageImagePlacements.findOne({
      where: {
        page_id: pageRoute._id,
        route,
        slot_key: slot,
        is_active: true,
      },
      order: { updatedAt: 'DESC', createdAt: 'DESC' },
    });
  }

  async createRoute(dto: CreatePageRouteDto) {
    const routePath = normalizeRoutePath(dto.route_path);
    if (await this.pageRoutes.findOneBy({ route_path: routePath })) {
      throw new ConflictException('Application route already exists');
    }
    return this.pageRoutes.save(
      this.pageRoutes.create({
        ...dto,
        route_path: routePath,
        is_system_route: dto.is_system_route ?? false,
        is_protected: dto.is_protected ?? false,
        is_access_restricted: dto.is_access_restricted ?? false,
        access_roles: dto.access_roles ?? [],
        access_user_ids: dto.access_user_ids ?? [],
      }),
    );
  }

  async updateRoute(id: string, dto: UpdatePageRouteDto) {
    const route = await this.pageRoutes.findOneBy({ _id: id });
    if (!route) throw new NotFoundException('Application route not found');

    if (dto.route_path) {
      const routePath = normalizeRoutePath(dto.route_path);
      if (
        (route.is_protected || route.is_system_route) &&
        routePath !== route.route_path
      ) {
        throw new ConflictException(
          'Protected application routes cannot be moved',
        );
      }
      const duplicate = await this.pageRoutes.findOneBy({
        route_path: routePath,
      });
      if (duplicate && duplicate._id !== id) {
        throw new ConflictException('Application route already exists');
      }
      dto.route_path = routePath;
    }
    Object.assign(route, dto);
    return this.pageRoutes.save(route);
  }

  async removeRoute(id: string) {
    const route = await this.pageRoutes.findOneBy({ _id: id });
    if (!route) throw new NotFoundException('Application route not found');
    if (route.is_protected || route.is_system_route) {
      throw new ConflictException(
        'Protected application routes cannot be deleted',
      );
    }
    await this.pageRoutes.delete({ _id: id });
    return { message: 'Application route deleted' };
  }

  async canAccess(slug: string, user: { _id: string; role: string }) {
    if (slug == null) throw new NotFoundException('Page not found');
    const route = await this.findRouteByPath(slug);
    if (route) return { allowed: this.isAllowed(route, user) };

    const page = await this.pages.findOneBy({
      slug: slug.replace(/^\/+|\/+$/g, '').toLowerCase(),
    });
    if (!page || !page.is_access_restricted) return { allowed: true };
    return { allowed: this.isAllowed(page, user) };
  }

  async accessPolicy(path: string) {
    if (path == null) throw new NotFoundException('Page not found');
    const route = await this.findRouteByPath(path);
    if (route) return { restricted: Boolean(route.is_access_restricted) };

    const page = await this.pages.findOneBy({
      slug: path.replace(/^\/+|\/+$/g, '').toLowerCase(),
    });
    return { restricted: Boolean(page?.is_access_restricted) };
  }

  findBySlug(slug: string) {
    if (slug == null) throw new NotFoundException('Page not found');
    return this.pages.findOneBy({
      slug: slug.replace(/^\/+|\/+$/g, '').toLowerCase(),
      is_published: true,
    });
  }

  private isAllowed(
    record: Pick<
      Page | PageRoute,
      'is_access_restricted' | 'access_roles' | 'access_user_ids'
    >,
    user: { _id: string; role: string },
  ) {
    if (!record.is_access_restricted) return true;
    return Boolean(
      record.access_roles?.includes(user.role as UserRole) ||
      record.access_user_ids?.includes(user._id),
    );
  }

  private async findRouteByPath(path: string) {
    const withLeadingSlash = path.startsWith('/') ? path : `/${path}`;
    const normalized = normalizeRoutePath(withLeadingSlash);
    const exact = await this.pageRoutes.findOneBy({ route_path: normalized });
    if (exact) return exact;

    const routes = await this.pageRoutes.find();
    return (
      routes.find((route) => this.matchesRoute(route.route_path, normalized)) ??
      null
    );
  }

  private matchesRoute(routePath: string, pathname: string) {
    const routeSegments = routePath.replace(/^\/+|\/+$/g, '').split('/');
    const pathSegments = pathname.replace(/^\/+|\/+$/g, '').split('/');
    if (routeSegments.length !== pathSegments.length) return false;
    return routeSegments.every((segment, index) => {
      if (/^\[\.\.\..+\]$/.test(segment))
        return index === routeSegments.length - 1;
      if (/^\[.+\]$/.test(segment)) return Boolean(pathSegments[index]);
      return segment === pathSegments[index];
    });
  }
}
