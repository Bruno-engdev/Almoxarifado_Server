import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Movement } from '../movements/entities/movement.entity';
import { Tool } from '../tools/entities/tool.entity';
import { ToolType } from '../tool-types/entities/tool-type.entity';
import { DashboardQueryDto } from './dto/dashboard-query.dto';
import { MovementType } from '../common/enums/movement-type.enum';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Movement)
    private readonly movementRepository: Repository<Movement>,
    @InjectRepository(Tool)
    private readonly toolRepository: Repository<Tool>,
    @InjectRepository(ToolType)
    private readonly toolTypeRepository: Repository<ToolType>,
  ) {}

  private applyDateFilters(
    qb: any,
    query: DashboardQueryDto,
    alias: string = 'movement',
  ) {
    if (query.date_from) {
      qb.andWhere(`${alias}.timestamp >= :dateFrom`, {
        dateFrom: query.date_from,
      });
    }
    if (query.date_to) {
      qb.andWhere(`${alias}.timestamp <= :dateTo`, {
        dateTo: query.date_to,
      });
    }
    if (query.tool_type_id) {
      qb.andWhere('tool.tool_type_id = :typeId', {
        typeId: query.tool_type_id,
      });
    }
    if (query.tool_name) {
      qb.andWhere('LOWER(tool.name) LIKE :toolName', {
        toolName: `%${query.tool_name.toLowerCase()}%`,
      });
    }
    return qb;
  }

  async getSummary(query: DashboardQueryDto) {
    const [
      totalMovements,
      totalConsumption,
      totalStockValue,
      toolsBelowMin,
      criticalTools,
    ] = await Promise.all([
      this.getTotalMovements(query),
      this.getTotalConsumption(query),
      this.getTotalStockValue(),
      this.getToolsBelowMinimum(),
      this.getCriticalToolsAvailability(),
    ]);

    return {
      total_movements: totalMovements,
      total_consumption: totalConsumption,
      total_stock_value: totalStockValue,
      tools_below_minimum: toolsBelowMin,
      critical_tools: criticalTools,
    };
  }

  private async getTotalMovements(query: DashboardQueryDto): Promise<number> {
    const qb = this.movementRepository
      .createQueryBuilder('movement')
      .leftJoin('movement.tool', 'tool');

    this.applyDateFilters(qb, query);

    return qb.getCount();
  }

  private async getTotalConsumption(query: DashboardQueryDto) {
    const qb = this.movementRepository
      .createQueryBuilder('movement')
      .leftJoin('movement.tool', 'tool')
      .select('COALESCE(SUM(movement.quantity * movement.unit_cost), 0)', 'total')
      .where('movement.movement_type = :type', { type: MovementType.OUT });

    this.applyDateFilters(qb, query);

    const result = await qb.getRawOne();
    return Number(result?.total || 0);
  }

  private async getTotalStockValue(): Promise<number> {
    const result = await this.toolRepository
      .createQueryBuilder('tool')
      .select('COALESCE(SUM(tool.current_stock * tool.unit_cost), 0)', 'total')
      .getRawOne();
    return Number(result?.total || 0);
  }

  private async getToolsBelowMinimum() {
    return this.toolRepository
      .createQueryBuilder('tool')
      .leftJoinAndSelect('tool.tool_type', 'tool_type')
      .where('tool.current_stock < tool.min_stock')
      .getMany();
  }

  private async getCriticalToolsAvailability() {
    return this.toolRepository
      .createQueryBuilder('tool')
      .leftJoinAndSelect('tool.tool_type', 'tool_type')
      .where('tool.is_critical = 1')
      .select([
        'tool.id',
        'tool.name',
        'tool.current_stock',
        'tool.min_stock',
        'tool.max_stock',
        'tool_type.name',
      ])
      .getMany();
  }

  async getMonthlyConsumption(query: DashboardQueryDto) {
    const qb = this.movementRepository
      .createQueryBuilder('movement')
      .leftJoin('movement.tool', 'tool')
      .select("strftime('%Y-%m', movement.timestamp)", 'month')
      .addSelect('SUM(movement.quantity)', 'total_quantity')
      .addSelect('SUM(movement.quantity * movement.unit_cost)', 'total_cost')
      .where('movement.movement_type = :type', { type: MovementType.OUT })
      .groupBy('month')
      .orderBy('month', 'ASC');

    this.applyDateFilters(qb, query);

    return qb.getRawMany();
  }

  async getMonthlyInOut(query: DashboardQueryDto) {
    const qb = this.movementRepository
      .createQueryBuilder('movement')
      .leftJoin('movement.tool', 'tool')
      .select("strftime('%Y-%m', movement.timestamp)", 'month')
      .addSelect('movement.movement_type', 'movement_type')
      .addSelect('SUM(movement.quantity)', 'total_quantity')
      .groupBy('month')
      .addGroupBy('movement.movement_type')
      .orderBy('month', 'ASC');

    this.applyDateFilters(qb, query);

    return qb.getRawMany();
  }

  async getMostConsumedTools(query: DashboardQueryDto) {
    const qb = this.movementRepository
      .createQueryBuilder('movement')
      .leftJoin('movement.tool', 'tool')
      .select('tool.id', 'tool_id')
      .addSelect('tool.name', 'tool_name')
      .addSelect('SUM(movement.quantity)', 'total_consumed')
      .where('movement.movement_type = :type', { type: MovementType.OUT })
      .groupBy('tool.id')
      .addGroupBy('tool.name')
      .orderBy('total_consumed', 'DESC')
      .limit(20);

    this.applyDateFilters(qb, query);

    return qb.getRawMany();
  }

  async getStockByType() {
    return this.toolRepository
      .createQueryBuilder('tool')
      .leftJoin('tool.tool_type', 'tool_type')
      .select('tool_type.id', 'type_id')
      .addSelect('tool_type.name', 'type_name')
      .addSelect('SUM(tool.current_stock)', 'total_stock')
      .addSelect('COUNT(tool.id)', 'tool_count')
      .groupBy('tool_type.id')
      .addGroupBy('tool_type.name')
      .getRawMany();
  }

  async getIdleTools(idleDays: number = 30) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - idleDays);

    const subQuery = this.movementRepository
      .createQueryBuilder('m')
      .select('m.tool_id')
      .where('m.timestamp >= :cutoff', { cutoff: cutoff.toISOString() });

    return this.toolRepository
      .createQueryBuilder('tool')
      .leftJoinAndSelect('tool.tool_type', 'tool_type')
      .where(`tool.id NOT IN (${subQuery.getQuery()})`)
      .setParameters(subQuery.getParameters())
      .getMany();
  }

  async getRecentMovements(limit: number = 20) {
    return this.movementRepository.find({
      relations: ['tool', 'employee', 'machine'],
      order: { timestamp: 'DESC' },
      take: limit,
    });
  }

  async getAverageLifespan() {
    const result = await this.toolRepository
      .createQueryBuilder('tool')
      .select('AVG(tool.avg_lifespan_hours)', 'avg_lifespan')
      .where('tool.avg_lifespan_hours IS NOT NULL')
      .getRawOne();
    return { avg_lifespan_hours: Number(result?.avg_lifespan || 0) };
  }

  async getCapitalParado() {
    const result = await this.toolRepository
      .createQueryBuilder('tool')
      .select('COALESCE(SUM(tool.current_stock * tool.unit_cost), 0)', 'total')
      .getRawOne();
    return { capital_parado: Number(result?.total || 0) };
  }

  async getHighMaintenanceTools(query: DashboardQueryDto) {
    const qb = this.movementRepository
      .createQueryBuilder('movement')
      .leftJoin('movement.tool', 'tool')
      .select('tool.id', 'tool_id')
      .addSelect('tool.name', 'tool_name')
      .addSelect('COUNT(movement.id)', 'movement_count')
      .where('movement.movement_type = :type', { type: MovementType.OUT })
      .groupBy('tool.id')
      .addGroupBy('tool.name')
      .orderBy('movement_count', 'DESC')
      .limit(20);

    this.applyDateFilters(qb, query);

    return qb.getRawMany();
  }

  async getRarelyUsedTools(query: DashboardQueryDto) {
    const qb = this.movementRepository
      .createQueryBuilder('movement')
      .leftJoin('movement.tool', 'tool')
      .select('tool.id', 'tool_id')
      .addSelect('tool.name', 'tool_name')
      .addSelect('COUNT(movement.id)', 'movement_count')
      .where('movement.movement_type = :type', { type: MovementType.OUT })
      .groupBy('tool.id')
      .addGroupBy('tool.name')
      .orderBy('movement_count', 'ASC')
      .limit(20);

    this.applyDateFilters(qb, query);

    return qb.getRawMany();
  }

  async getMonthlyCost(query: DashboardQueryDto) {
    const qb = this.movementRepository
      .createQueryBuilder('movement')
      .leftJoin('movement.tool', 'tool')
      .select("strftime('%Y-%m', movement.timestamp)", 'month')
      .addSelect('SUM(movement.quantity * movement.unit_cost)', 'total_cost')
      .where('movement.movement_type = :type', { type: MovementType.IN })
      .groupBy('month')
      .orderBy('month', 'ASC');

    this.applyDateFilters(qb, query);

    return qb.getRawMany();
  }

  async getCharts(query: DashboardQueryDto) {
    const [
      monthlyConsumption,
      monthlyInOut,
      mostConsumed,
      stockByType,
      monthlyCost,
    ] = await Promise.all([
      this.getMonthlyConsumption(query),
      this.getMonthlyInOut(query),
      this.getMostConsumedTools(query),
      this.getStockByType(),
      this.getMonthlyCost(query),
    ]);

    return {
      monthly_consumption: monthlyConsumption,
      monthly_in_out: monthlyInOut,
      most_consumed_tools: mostConsumed,
      stock_by_type: stockByType,
      monthly_cost: monthlyCost,
    };
  }

  async getDashboard(query: DashboardQueryDto) {
    const [
      summary,
      charts,
      recentMovements,
      avgLifespan,
      capitalParado,
      idleTools,
      highMaintenanceTools,
      rarelyUsedTools,
    ] = await Promise.all([
      this.getSummary(query),
      this.getCharts(query),
      this.getRecentMovements(),
      this.getAverageLifespan(),
      this.getCapitalParado(),
      this.getIdleTools(query.idle_days || 30),
      this.getHighMaintenanceTools(query),
      this.getRarelyUsedTools(query),
    ]);

    return {
      summary,
      charts,
      recent_movements: recentMovements,
      avg_lifespan: avgLifespan,
      capital_parado: capitalParado,
      idle_tools: idleTools,
      high_maintenance_tools: highMaintenanceTools,
      rarely_used_tools: rarelyUsedTools,
    };
  }
}
