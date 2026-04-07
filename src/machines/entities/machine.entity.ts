import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('machines')
export class Machine {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 200 })
  name: string;
}
