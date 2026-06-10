import {
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateReportDto {
  @IsUUID()
  taskId: string;

  @IsObject()
  payload: Record<string, unknown>;

  /** Client-generated key; duplicate submissions return the original report. */
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  idempotencyKey?: string;
}
