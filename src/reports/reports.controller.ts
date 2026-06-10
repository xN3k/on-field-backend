import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { paginationMeta } from '../common/dto/pagination.dto';
import { CreateReportDto } from './dto/create-report.dto';
import { QueryReportsDto } from './dto/query-reports.dto';
import { ReportsService } from './reports.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  async create(
    @CurrentUser('userId') userId: string,
    @Body() dto: CreateReportDto,
    @Headers('idempotency-key') headerKey?: string,
  ) {
    const result = await this.reportsService.create(userId, {
      ...dto,
      idempotencyKey: dto.idempotencyKey ?? headerKey,
    });
    return result.report;
  }

  @Get()
  async findMany(@Query() query: QueryReportsDto) {
    const { items, total } = await this.reportsService.findMany(query);
    return { data: items, meta: paginationMeta(total, query.page, query.limit) };
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.reportsService.findOneOrThrow(id);
  }
}
