import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Tool } from '../../tools/entities/tool.entity';

@Entity('tool_stock_alerts')
export class ToolStockAlert {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  tool_id: number;

  @ManyToOne(() => Tool, { eager: true })
  @JoinColumn({ name: 'tool_id' })
  tool: Tool;

  @Column({ type: 'int' })
  current_stock: number;

  @Column({ type: 'int' })
  min_stock: number;

  @Column({ type: 'int', default: 0 })
  is_critical: number;

  @Column({ type: 'int', default: 0 })
  is_read: number;

  @Column({ type: 'datetime', nullable: true })
  cleared_at: Date;

  @CreateDateColumn()
  created_at: Date;
}
