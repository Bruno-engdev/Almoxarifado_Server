import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Tool } from './tool.entity';

@Entity('tool_parameters')
export class ToolParameter {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  tool_id: number;

  @ManyToOne(() => Tool, (tool) => tool.parameters, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tool_id' })
  tool: Tool;

  @Column({ length: 200 })
  parameter_name: string;

  @Column({ length: 500 })
  parameter_value: string;
}
