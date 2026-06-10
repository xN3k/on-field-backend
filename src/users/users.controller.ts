import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { PaginationDto, paginationMeta } from '../common/dto/pagination.dto';
import { UpdateDeviceTokenDto } from './dto/update-device-token.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserEntity } from './entities/user.entity';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles(Role.ADMIN, Role.MANAGER)
  async list(@Query() pagination: PaginationDto) {
    const { items, total } = await this.usersService.list(
      pagination.skip,
      pagination.limit,
    );
    return {
      data: items,
      meta: paginationMeta(total, pagination.page, pagination.limit),
    };
  }

  @Patch('me/device-token')
  updateMyDeviceToken(
    @CurrentUser('userId') userId: string,
    @Body() dto: UpdateDeviceTokenDto,
  ) {
    return this.usersService.updateDeviceToken(userId, dto.deviceToken);
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.MANAGER)
  async findOne(@Param('id') id: string) {
    return UserEntity.from(await this.usersService.findByIdOrThrow(id));
  }

  @Patch(':id')
  @Roles(Role.ADMIN)
  update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto);
  }
}
