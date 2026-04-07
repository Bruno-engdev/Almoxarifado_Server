import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Tool } from '../../tools/entities/tool.entity';
import { Employee } from '../../employees/entities/employee.entity';
import { Machine } from '../../machines/entities/machine.entity';
import { MovementType } from '../../common/enums/movement-type.enum';
import { MovementCategory } from '../../common/enums/movement-category.enum';
import { LoanStatus } from '../../common/enums/loan-status.enum';

@Entity('movements')
export class Movement {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  tool_id: number;

  @ManyToOne(() => Tool, (tool) => tool.movements)
  @JoinColumn({ name: 'tool_id' })
  tool: Tool;

  @Column({ nullable: true })
  employee_id: number;

  @ManyToOne(() => Employee, { nullable: true, eager: true })
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @Column({ nullable: true })
  machine_id: number;

  @ManyToOne(() => Machine, { nullable: true, eager: true })
  @JoinColumn({ name: 'machine_id' })
  machine: Machine;

  @Column({ type: 'varchar', length: 5 })
  movement_type: MovementType;

  @Column({ type: 'varchar', length: 20 })
  category: MovementCategory;

  @Column({ type: 'int' })
  quantity: number;

  @CreateDateColumn()
  timestamp: Date;

  @Column({ type: 'datetime', nullable: true })
  return_timestamp: Date;

  @Column({ type: 'varchar', length: 20, nullable: true })
  loan_status: LoanStatus;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  unit_cost: number;
}
