import { PaginationDto } from '../../common/dto/pagination.dto';
export declare class QueryHistoryDto extends PaginationDto {
    userId?: string;
    from?: string;
    to?: string;
}
