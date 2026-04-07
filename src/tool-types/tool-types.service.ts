import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ToolType } from './entities/tool-type.entity';
import { CreateToolTypeDto } from './dto/create-tool-type.dto';

@Injectable()
export class ToolTypesService {
  constructor(
    @InjectRepository(ToolType)
    private readonly toolTypeRepository: Repository<ToolType>,
  ) {}

  async findAll(): Promise<ToolType[]> {
    return this.toolTypeRepository.find({ order: { name: 'ASC' } });
  }

  async create(dto: CreateToolTypeDto): Promise<ToolType> {
    const toolType = this.toolTypeRepository.create(dto);
    return this.toolTypeRepository.save(toolType);
  }

  async remove(id: number): Promise<void> {
    const toolType = await this.toolTypeRepository.findOne({ where: { id } });
    if (!toolType) {
      throw new NotFoundException(`Tipo de ferramenta #${id} não encontrado`);
    }
    await this.toolTypeRepository.remove(toolType);
  }
}
