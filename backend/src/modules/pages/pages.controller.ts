import {
  Body,
  BadRequestException,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '../../database/entities';
import { Public, Roles } from '../../decorator/customize';
import { RolesGuard } from '../../auth/passport/roles.guard';
import { CreatePageDto } from './dto/create-page.dto';
import { CreatePageRouteDto } from './dto/create-page-route.dto';
import { UpdatePageDto } from './dto/update-page.dto';
import { UpdatePageRouteDto } from './dto/update-page-route.dto';
import { PagesService } from './pages.service';

type AuthenticatedRequest = {
  user: { _id: string; role: string };
};

@Controller('pages')
export class PagesController {
  constructor(private readonly pagesService: PagesService) {}

  @Get('access-check')
  async checkAccess(
    @Query('slug') slug: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const result = await this.pagesService.canAccess(slug, req.user);
    if (!result.allowed) {
      throw new ForbiddenException('You cannot access this page');
    }
    return result;
  }

  @Get('access-policy')
  @Public()
  accessPolicy(@Query('slug') slug: string) {
    return this.pagesService.accessPolicy(slug);
  }

  @Get('placements')
  @Public()
  findImagePlacement(
    @Query('route') route: string,
    @Query('slot_key') slotKey: string,
  ) {
    if (!route || !slotKey) {
      throw new BadRequestException('route and slot_key are required');
    }
    return this.pagesService.findImagePlacement(route, slotKey);
  }

  @Get('content/:slug')
  async getPublishedPage(
    @Param('slug') slug: string,
    @Req() req: AuthenticatedRequest,
  ) {
    const page = await this.pagesService.findBySlug(slug);
    if (!page?.is_published) throw new NotFoundException('Page not found');
    const access = await this.pagesService.canAccess(slug, req.user);
    if (!access.allowed) {
      throw new ForbiddenException('You cannot access this page');
    }
    return page;
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  create(@Body() dto: CreatePageDto) {
    return this.pagesService.create(dto);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  findAll() {
    return this.pagesService.findAll();
  }

  @Get('routes')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  findAllRoutes() {
    return this.pagesService.findAllRoutes();
  }

  @Post('routes')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  createRoute(@Body() dto: CreatePageRouteDto) {
    return this.pagesService.createRoute(dto);
  }

  @Patch('routes/:id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  updateRoute(@Param('id') id: string, @Body() dto: UpdatePageRouteDto) {
    return this.pagesService.updateRoute(id, dto);
  }

  @Delete('routes/:id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  removeRoute(@Param('id') id: string) {
    return this.pagesService.removeRoute(id);
  }

  @Get(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  findOne(@Param('id') id: string) {
    return this.pagesService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  update(@Param('id') id: string, @Body() dto: UpdatePageDto) {
    return this.pagesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  remove(@Param('id') id: string) {
    return this.pagesService.remove(id);
  }
}
