import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { ToolType } from '../../tool-types/entities/tool-type.entity';
import { ToolParameter } from './tool-parameter.entity';
import { Movement } from '../../movements/entities/movement.entity';

@Entity('tools')
export class Tool {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 200 })
  name: string;

  @Column({ length: 100, nullable: true })
  origin_id: string;

  @Column()
  tool_type_id: number;

  @ManyToOne(() => ToolType, { eager: true })
  @JoinColumn({ name: 'tool_type_id' })
  tool_type: ToolType;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ length: 200, nullable: true })
  location: string;

  @Column({ type: 'int', default: 0 })
  min_stock: number;

  @Column({ type: 'int', default: 0 })
  max_stock: number;

  @Column({ type: 'int', default: 0 })
  current_stock: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  unit_cost: number;

  @Column({ type: 'int', default: 0 })
  is_critical: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  avg_lifespan_hours: number;

  @OneToMany(() => ToolParameter, (param) => param.tool, {
    cascade: true,
    eager: true,
  })
  parameters: ToolParameter[];

  @OneToMany(() => Movement, (movement) => movement.tool)
  movements: Movement[];
}
