import {
  IsString,
  IsOptional,
  IsNumber,
  IsInt,
  IsArray,
  ValidateNested,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ToolParameterDto } from './create-tool.dto';

export class UpdateToolDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  origin_id?: string;

  @IsInt()
  @IsOptional()
  tool_type_id?: number;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  location?: string;

  @IsInt()
  @Min(0)
  @IsOptional()
  min_stock?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  max_stock?: number;

  @IsInt()
  @IsOptional()
  is_critical?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  avg_lifespan_hours?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ToolParameterDto)
  @IsOptional()
  parameters?: ToolParameterDto[];
}
