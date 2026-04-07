import { IsOptional, IsString, IsInt } from 'class-validator';
import { Type } from 'class-transformer';

export class DashboardQueryDto {
  @IsString()
  @IsOptional()
  date_from?: string;

  @IsString()
  @IsOptional()
  date_to?: string;

  @IsInt()
  @IsOptional()
  @Type(() => Number)
  tool_type_id?: number;

  @IsString()
  @IsOptional()
  tool_name?: string;

  @IsInt()
  @IsOptional()
  @Type(() => Number)
  idle_days?: number;
}
