import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { AuthUser } from '../common/types/request-with-user';
import { SyncBatchDto } from './dto/sync-batch.dto';
import { SyncService } from './sync.service';

@Controller('sync')
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Post('batch')
  @Roles(Role.WORKER, Role.MANAGER, Role.ADMIN)
  @HttpCode(HttpStatus.ACCEPTED)
  enqueue(@CurrentUser() user: AuthUser, @Body() dto: SyncBatchDto) {
    return this.syncService.enqueueBatch(user, dto);
  }

  @Get('batch/:id')
  getBatch(@Param('id') id: string) {
    return this.syncService.getBatch(id);
  }
}
