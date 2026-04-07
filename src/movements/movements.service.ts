import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Movement } from './entities/movement.entity';
import { Tool } from '../tools/entities/tool.entity';
import { CreateMovementDto } from './dto/create-movement.dto';
import { ReturnLoanDto } from './dto/return-loan.dto';
import { MovementQueryDto } from './dto/movement-query.dto';
import { MovementType } from '../common/enums/movement-type.enum';
import { MovementCategory } from '../common/enums/movement-category.enum';
import { LoanStatus } from '../common/enums/loan-status.enum';

@Injectable()
export class MovementsService {
  constructor(
    @InjectRepository(Movement)
    private readonly movementRepository: Repository<Movement>,
    @InjectRepository(Tool)
    private readonly toolRepository: Repository<Tool>,
    private readonly dataSource: DataSource,
  ) {}

  async findAll(query: MovementQueryDto) {
    const qb = this.movementRepository
      .createQueryBuilder('movement')
      .leftJoinAndSelect('movement.tool', 'tool')
      .leftJoinAndSelect('movement.employee', 'employee')
      .leftJoinAndSelect('movement.machine', 'machine');

    if (query.tool_id) {
      qb.andWhere('movement.tool_id = :toolId', { toolId: query.tool_id });
    }
    if (query.movement_type) {
      qb.andWhere('movement.movement_type = :type', {
        type: query.movement_type,
      });
    }
    if (query.category) {
      qb.andWhere('movement.category = :category', {
        category: query.category,
      });
    }

    qb.orderBy('movement.timestamp', 'DESC');

    if (query.limit) {
      qb.take(query.limit);
    }
    if (query.offset) {
      qb.skip(query.offset);
    }

    return qb.getMany();
  }

  async create(dto: CreateMovementDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const tool = await queryRunner.manager.findOne(Tool, {
        where: { id: dto.tool_id },
        lock: { mode: 'pessimistic_write' },
      });

      if (!tool) {
        throw new NotFoundException(
          `Ferramenta #${dto.tool_id} não encontrada`,
        );
      }

      // Validações por categoria
      if (dto.category === MovementCategory.REPOSICAO) {
        if (dto.employee_id) {
          throw new BadRequestException(
            'REPOSICAO não deve ter employee_id. Use machine_id.',
          );
        }
      }

      const movement = new Movement();
      movement.tool_id = dto.tool_id;
      movement.employee_id = dto.employee_id ?? (null as any);
      movement.machine_id = dto.machine_id ?? (null as any);
      movement.movement_type = dto.movement_type;
      movement.category = dto.category;
      movement.quantity = dto.quantity;
      movement.notes = dto.notes ?? (null as any);

      if (dto.movement_type === MovementType.IN) {
        // Entrada: somar ao estoque
        if (dto.unit_cost === undefined || dto.unit_cost < 0) {
          throw new BadRequestException(
            'Entrada de estoque exige unit_cost >= 0',
          );
        }

        tool.current_stock += dto.quantity;
        tool.unit_cost = dto.unit_cost;
        movement.unit_cost = dto.unit_cost;
      } else if (dto.movement_type === MovementType.OUT) {
        // Saída: verificar se não fica negativo
        if (tool.current_stock - dto.quantity < 0) {
          throw new BadRequestException(
            `Estoque insuficiente. Disponível: ${tool.current_stock}, solicitado: ${dto.quantity}`,
          );
        }

        tool.current_stock -= dto.quantity;
        movement.unit_cost = Number(tool.unit_cost);

        // Empréstimo: marcar status
        if (dto.category === MovementCategory.EMPRESTIMO) {
          if (!dto.employee_id) {
            throw new BadRequestException(
              'EMPRESTIMO com saída exige employee_id',
            );
          }
          movement.loan_status = LoanStatus.PENDENTE;
        }
      }

      await queryRunner.manager.save(Tool, tool);
      const savedMovement = await queryRunner.manager.save(Movement, movement);

      await queryRunner.commitTransaction();

      return this.movementRepository.findOne({
        where: { id: savedMovement.id },
        relations: ['tool', 'employee', 'machine'],
      });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async returnLoan(movementId: number, dto: ReturnLoanDto) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const movement = await queryRunner.manager.findOne(Movement, {
        where: { id: movementId },
        relations: ['tool'],
      });

      if (!movement) {
        throw new NotFoundException(
          `Movimentação #${movementId} não encontrada`,
        );
      }

      if (movement.category !== MovementCategory.EMPRESTIMO) {
        throw new BadRequestException(
          'Apenas empréstimos podem ser devolvidos',
        );
      }

      if (movement.movement_type !== MovementType.OUT) {
        throw new BadRequestException(
          'Apenas saídas de empréstimo podem ser devolvidas',
        );
      }

      if (movement.loan_status === LoanStatus.ENTREGUE) {
        throw new BadRequestException('Este empréstimo já foi devolvido');
      }

      // Atualizar movimentação
      movement.loan_status = LoanStatus.ENTREGUE;
      movement.return_timestamp = new Date();
      if (dto.notes) {
        movement.notes = movement.notes
          ? `${movement.notes} | Devolução: ${dto.notes}`
          : `Devolução: ${dto.notes}`;
      }

      // Devolver ao estoque
      const tool = await queryRunner.manager.findOne(Tool, {
        where: { id: movement.tool_id },
        lock: { mode: 'pessimistic_write' },
      });

      if (!tool) {
        throw new NotFoundException('Ferramenta associada não encontrada');
      }

      tool.current_stock += movement.quantity;

      await queryRunner.manager.save(Movement, movement);
      await queryRunner.manager.save(Tool, tool);

      await queryRunner.commitTransaction();

      return this.movementRepository.findOne({
        where: { id: movementId },
        relations: ['tool', 'employee', 'machine'],
      });
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
