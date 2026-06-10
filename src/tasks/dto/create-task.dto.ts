import { Type } from 'class-transformer';
import {
  IsInt,
  IsLatitude,
  IsLongitude,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateTaskDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsUUID()
  assignedToId: string;

  @IsOptional()
  @Type(() => Number)
  @IsLatitude()
  geofenceLat?: number;

  @IsOptional()
  @Type(() => Number)
  @IsLongitude()
  geofenceLng?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  geofenceRadius?: number;
}
