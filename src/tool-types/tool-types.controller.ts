import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { ToolTypesService } from './tool-types.service';
import { CreateToolTypeDto } from './dto/create-tool-type.dto';

@Controller('tool-types')
export class ToolTypesController {
  constructor(private readonly toolTypesService: ToolTypesService) {}

  @Get()
  async findAll() {
    return this.toolTypesService.findAll();
  }

  @Post()
  async create(@Body() dto: CreateToolTypeDto) {
    return this.toolTypesService.create(dto);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.toolTypesService.remove(id);
    return { message: 'Tipo de ferramenta removido' };
  }
}
