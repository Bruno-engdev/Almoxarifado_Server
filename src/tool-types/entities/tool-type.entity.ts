import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('tool_types')
export class ToolType {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 200 })
  name: string;
}
