import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsInt,
  IsArray,
  ValidateNested,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ToolParameterDto {
  @IsString()
  @IsNotEmpty()
  parameter_name: string;

  @IsString()
  @IsNotEmpty()
  parameter_value: string;
}

export class CreateToolDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  origin_id?: string;

  @IsInt()
  tool_type_id: number;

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
  @Min(0)
  @IsOptional()
  current_stock?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  unit_cost?: number;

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
