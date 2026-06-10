import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { Role } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { paginationMeta } from '../common/dto/pagination.dto';
import { AuthUser } from '../common/types/request-with-user';
import { CreateLocationDto } from './dto/create-location.dto';
import { NearbyDto } from './dto/nearby.dto';
import { QueryHistoryDto } from './dto/query-history.dto';
import { LocationService } from './location.service';

@Controller('location')
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  @Post()
  ingest(@CurrentUser() user: AuthUser, @Body() dto: CreateLocationDto) {
    return this.locationService.ingest(user.userId, user.teamId, dto);
  }

  @Get('history')
  async history(@Query() query: QueryHistoryDto, @CurrentUser() user: AuthUser) {
    const { items, total } = await this.locationService.history(query, user);
    return { data: items, meta: paginationMeta(total, query.page, query.limit) };
  }

  @Get('nearby')
  @Roles(Role.ADMIN, Role.MANAGER)
  nearby(@Query() dto: NearbyDto) {
    return this.locationService.nearby(dto);
  }

  @Get(':userId/latest')
  @Roles(Role.ADMIN, Role.MANAGER)
  latest(@Param('userId') userId: string) {
    return this.locationService.latestForUser(userId);
  }
}
