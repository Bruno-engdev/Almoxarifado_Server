import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tool } from './entities/tool.entity';
import { ToolParameter } from './entities/tool-parameter.entity';
import { CreateToolDto } from './dto/create-tool.dto';
import { UpdateToolDto } from './dto/update-tool.dto';
import { ToolQueryDto } from './dto/tool-query.dto';
import { ToolStatus } from '../common/enums/tool-status.enum';

@Injectable()
export class ToolsService {
  constructor(
    @InjectRepository(Tool)
    private readonly toolRepository: Repository<Tool>,
    @InjectRepository(ToolParameter)
    private readonly toolParameterRepository: Repository<ToolParameter>,
  ) {}

  computeStatus(tool: Tool): ToolStatus {
    if (tool.current_stock <= 0) {
      return ToolStatus.CRITICAL;
    }
    if (tool.current_stock < tool.min_stock) {
      return ToolStatus.LOW_STOCK;
    }
    return ToolStatus.OK;
  }

  private enrichWithStatus(tool: Tool) {
    return {
      ...tool,
      status: this.computeStatus(tool),
    };
  }

  async findAll(query: ToolQueryDto) {
    const qb = this.toolRepository
      .createQueryBuilder('tool')
      .leftJoinAndSelect('tool.tool_type', 'tool_type')
      .leftJoinAndSelect('tool.parameters', 'parameters');

    if (query.search) {
      qb.where(
        '(LOWER(tool.name) LIKE :search OR LOWER(tool_type.name) LIKE :search)',
        { search: `%${query.search.toLowerCase()}%` },
      );
    }

    qb.orderBy('tool.name', 'ASC');

    const tools = await qb.getMany();
    return tools.map((tool) => this.enrichWithStatus(tool));
  }

  async findById(id: number) {
    const tool = await this.toolRepository.findOne({
      where: { id },
      relations: ['tool_type', 'parameters'],
    });
    if (!tool) {
      throw new NotFoundException(`Ferramenta #${id} não encontrada`);
    }
    return this.enrichWithStatus(tool);
  }

  async create(dto: CreateToolDto) {
    const { parameters, ...toolData } = dto;

    const tool = this.toolRepository.create(toolData);
    const saved = await this.toolRepository.save(tool);

    if (parameters && parameters.length > 0) {
      const params = parameters.map((p) =>
        this.toolParameterRepository.create({
          tool_id: saved.id,
          ...p,
        }),
      );
      await this.toolParameterRepository.save(params);
    }

    return this.findById(saved.id);
  }

  async update(id: number, dto: UpdateToolDto) {
    const tool = await this.toolRepository.findOne({ where: { id } });
    if (!tool) {
      throw new NotFoundException(`Ferramenta #${id} não encontrada`);
    }

    const { parameters, ...toolData } = dto;

    Object.assign(tool, toolData);
    await this.toolRepository.save(tool);

    if (parameters !== undefined) {
      await this.toolParameterRepository.delete({ tool_id: id });
      if (parameters.length > 0) {
        const params = parameters.map((p) =>
          this.toolParameterRepository.create({
            tool_id: id,
            ...p,
          }),
        );
        await this.toolParameterRepository.save(params);
      }
    }

    return this.findById(id);
  }
}
