import { IsOptional, IsString } from 'class-validator';

export class ToolQueryDto {
  @IsString()
  @IsOptional()
  search?: string;
}
