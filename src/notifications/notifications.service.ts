import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { ToolStockAlert } from './entities/tool-stock-alert.entity';
import { Tool } from '../tools/entities/tool.entity';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectRepository(ToolStockAlert)
    private readonly alertRepository: Repository<ToolStockAlert>,
    @InjectRepository(Tool)
    private readonly toolRepository: Repository<Tool>,
  ) {}

  async findAll() {
    return this.alertRepository.find({
      relations: ['tool'],
      order: { created_at: 'DESC' },
    });
  }

  async getUnreadCount(): Promise<{ count: number }> {
    const count = await this.alertRepository.count({
      where: { is_read: 0, cleared_at: IsNull() },
    });
    return { count };
  }

  async markAllAsRead(): Promise<{ updated: number }> {
    const result = await this.alertRepository.update(
      { is_read: 0 },
      { is_read: 1 },
    );
    return { updated: result.affected || 0 };
  }

  /**
   * Verifica todas as ferramentas e cria/limpa alertas conforme estoque.
   * - Cria alerta se ferramenta cruzou para abaixo do mínimo e não há alerta aberto.
   * - Limpa alerta se estoque voltou ao normal.
   */
  async refreshAlerts(): Promise<{ created: number; cleared: number }> {
    const tools = await this.toolRepository.find();
    let created = 0;
    let cleared = 0;

    for (const tool of tools) {
      const belowMinimum = tool.current_stock < tool.min_stock;
      const isCritical = tool.current_stock <= 0;

      // Buscar alerta aberto (não limpo)
      const openAlert = await this.alertRepository.findOne({
        where: { tool_id: tool.id, cleared_at: IsNull() },
      });

      if (belowMinimum) {
        // Se não existe alerta aberto, criar
        if (!openAlert) {
          const alert = this.alertRepository.create({
            tool_id: tool.id,
            current_stock: tool.current_stock,
            min_stock: tool.min_stock,
            is_critical: isCritical ? 1 : 0,
            is_read: 0,
          });
          await this.alertRepository.save(alert);
          created++;
          this.logger.log(
            `Alerta criado para ferramenta #${tool.id} (${tool.name}): estoque=${tool.current_stock}, min=${tool.min_stock}`,
          );
        } else {
          // Atualizar dados do alerta existente
          openAlert.current_stock = tool.current_stock;
          openAlert.is_critical = isCritical ? 1 : 0;
          await this.alertRepository.save(openAlert);
        }
      } else {
        // Estoque voltou ao normal: limpar alerta aberto
        if (openAlert) {
          openAlert.cleared_at = new Date();
          await this.alertRepository.save(openAlert);
          cleared++;
          this.logger.log(
            `Alerta limpo para ferramenta #${tool.id} (${tool.name}): estoque voltou ao normal`,
          );
        }
      }
    }

    return { created, cleared };
  }

  /**
   * Chamado após movimentações para verificar se a ferramenta precisa de alerta.
   */
  async checkToolAlert(toolId: number): Promise<void> {
    const tool = await this.toolRepository.findOne({
      where: { id: toolId },
    });
    if (!tool) return;

    const belowMinimum = tool.current_stock < tool.min_stock;
    const isCritical = tool.current_stock <= 0;

    const openAlert = await this.alertRepository.findOne({
      where: { tool_id: toolId, cleared_at: IsNull() },
    });

    if (belowMinimum && !openAlert) {
      const alert = this.alertRepository.create({
        tool_id: toolId,
        current_stock: tool.current_stock,
        min_stock: tool.min_stock,
        is_critical: isCritical ? 1 : 0,
        is_read: 0,
      });
      await this.alertRepository.save(alert);
    } else if (!belowMinimum && openAlert) {
      openAlert.cleared_at = new Date();
      await this.alertRepository.save(openAlert);
    } else if (belowMinimum && openAlert) {
      openAlert.current_stock = tool.current_stock;
      openAlert.is_critical = isCritical ? 1 : 0;
      await this.alertRepository.save(openAlert);
    }
  }
}
