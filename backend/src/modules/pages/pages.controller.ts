import { Controller, Get, Post, Body, Patch, Param, Delete, Query, Req, UseGuards, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PagesService } from './pages.service';
import { CreatePageDto } from './dto/create-page.dto';
import { UpdatePageDto } from './dto/update-page.dto';
import { RolesGuard } from '../../auth/passport/roles.guard';
import { Public, Roles } from '../../decorator/customize';
import { UserRole } from '../../database/entities';

@Controller('pages')
export class PagesController {
  constructor(private readonly pagesService: PagesService) {}

  @Get('access-check')
  async checkAccess(@Query('slug') slug: string, @Req() req: any) {
    const result = await this.pagesService.canAccess(slug, req.user);
    if (!result.allowed) throw new ForbiddenException('You cannot access this page');
    return result;
  }

  @Get('access-policy')
  @Public()
  accessPolicy(@Query('slug') slug: string) {
    return this.pagesService.accessPolicy(slug);
  }

  @Get('content/:slug')
  async getPublishedPage(@Param('slug') slug: string, @Req() req: any) {
    const page = await this.pagesService.findBySlug(slug);
    if (!page?.is_published) throw new NotFoundException('Page not found');
    const access = await this.pagesService.canAccess(slug, req.user);
    if (!access.allowed) throw new ForbiddenException('You cannot access this page');
    return page;
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  create(@Body() createPageDto: CreatePageDto) {
    return this.pagesService.create(createPageDto);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  findAll() {
    return this.pagesService.findAll();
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
  update(@Param('id') id: string, @Body() updatePageDto: UpdatePageDto) {
    return this.pagesService.update(id, updatePageDto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  remove(@Param('id') id: string) {
    return this.pagesService.remove(id);
  }
}
