import { CreateLocationDto } from '../../location/dto/create-location.dto';
import { CreateReportDto } from '../../reports/dto/create-report.dto';
export declare class SyncBatchDto {
    reports?: CreateReportDto[];
    locations?: CreateLocationDto[];
}
