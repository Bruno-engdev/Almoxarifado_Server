import { IsString, IsNotEmpty } from 'class-validator';

export class CreateToolTypeDto {
  @IsString()
  @IsNotEmpty()
  name: string;
}
