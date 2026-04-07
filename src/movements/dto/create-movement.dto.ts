import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { MovementType } from '../../common/enums/movement-type.enum';
import { MovementCategory } from '../../common/enums/movement-category.enum';

export class CreateMovementDto {
  @IsInt()
  tool_id: number;

  @IsInt()
  @IsOptional()
  employee_id?: number;

  @IsInt()
  @IsOptional()
  machine_id?: number;

  @IsEnum(MovementType)
  movement_type: MovementType;

  @IsEnum(MovementCategory)
  category: MovementCategory;

  @IsInt()
  @Min(1)
  quantity: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  unit_cost?: number;

  @IsString()
  @IsOptional()
  notes?: string;
}
