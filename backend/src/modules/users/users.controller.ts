import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  DefaultValuePipe,
  BadRequestException,
  Req,
  UseGuards,
} from '@nestjs/common';

import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { isValidEntityId } from '../../database/entity-id';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { Roles } from '../../decorator/customize';
import { RolesGuard } from '../../auth/passport/roles.guard';
import { UserRole } from '../../database/entities';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('profile/me')
  @UseGuards(RolesGuard)
  @Roles(UserRole.USER)
  getProfile(@Req() req: { user: { _id: string } }) {
    return this.usersService.findById(req.user._id);
  }

  @Patch('profile/me')
  @UseGuards(RolesGuard)
  @Roles(UserRole.USER)
  updateProfile(
    @Req() req: { user: { _id: string } },
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.update({ ...dto, _id: req.user._id });
  }

  // ======================
  // CREATE USER
  // ======================
  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  // ======================
  // GET ALL USERS
  // ======================
  @Get()
  findAll(
    @Query() query: Record<string, string | string[]>,
    @Query('current', new DefaultValuePipe(1), ParseIntPipe)
    current: number,
    @Query('pageSize', new DefaultValuePipe(10), ParseIntPipe)
    pageSize: number,
  ) {
    return this.usersService.findAll(query, current, pageSize);
  }

  // ======================
  // GET USER BY ID
  // ======================
  @Get(':id')
  findOne(@Param('id') id: string) {
    if (!isValidEntityId(id)) {
      throw new BadRequestException('Invalid user id');
    }

    return this.usersService.findById(id);
  }

  // ======================
  // UPDATE USER
  // ======================
  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    if (!isValidEntityId(id)) {
      throw new BadRequestException('Invalid user id');
    }

    return this.usersService.update({
      ...updateUserDto,
      _id: id,
    });
  }

  // ======================
  // DELETE USER (SOFT DELETE)
  // ======================
  @Delete(':id')
  remove(@Param('id') id: string) {
    if (!isValidEntityId(id)) {
      throw new BadRequestException('Invalid user id');
    }

    return this.usersService.remove(id);
  }
}
