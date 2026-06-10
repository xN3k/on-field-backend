import { Type } from 'class-transformer';
import { IsLatitude, IsLongitude, IsNumber, Min } from 'class-validator';

export class NearbyDto {
  @Type(() => Number)
  @IsLatitude()
  lat: number;

  @Type(() => Number)
  @IsLongitude()
  lng: number;

  @Type(() => Number)
  @IsNumber()
  @Min(1)
  radius: number; // meters
}
