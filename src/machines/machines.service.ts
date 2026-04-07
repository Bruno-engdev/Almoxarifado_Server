import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Machine } from './entities/machine.entity';
import { CreateMachineDto } from './dto/create-machine.dto';

@Injectable()
export class MachinesService {
  constructor(
    @InjectRepository(Machine)
    private readonly machineRepository: Repository<Machine>,
  ) {}

  async findAll(): Promise<Machine[]> {
    return this.machineRepository.find({ order: { name: 'ASC' } });
  }

  async create(dto: CreateMachineDto): Promise<Machine> {
    const machine = this.machineRepository.create(dto);
    return this.machineRepository.save(machine);
  }

  async remove(id: number): Promise<void> {
    const machine = await this.machineRepository.findOne({ where: { id } });
    if (!machine) {
      throw new NotFoundException(`Máquina #${id} não encontrada`);
    }
    await this.machineRepository.remove(machine);
  }
}
