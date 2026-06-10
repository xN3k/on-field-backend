import { TaskStatus } from '@prisma/client';
import { PaginationDto } from '../../common/dto/pagination.dto';
export declare class QueryTasksDto extends PaginationDto {
    status?: TaskStatus;
    assignedToId?: string;
}
