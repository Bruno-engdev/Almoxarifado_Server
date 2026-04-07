import { IsOptional, IsString, IsInt, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { MovementType } from '../../common/enums/movement-type.enum';
import { MovementCategory } from '../../common/enums/movement-category.enum';

export class MovementQueryDto {
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  tool_id?: number;

  @IsEnum(MovementType)
  @IsOptional()
  movement_type?: MovementType;

  @IsEnum(MovementCategory)
  @IsOptional()
  category?: MovementCategory;

  @IsInt()
  @IsOptional()
  @Type(() => Number)
  limit?: number;

  @IsInt()
  @IsOptional()
  @Type(() => Number)
  offset?: number;
}
