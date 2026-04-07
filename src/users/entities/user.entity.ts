import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';
import { Role } from '../../common/enums/role.enum';
import { Exclude } from 'class-transformer';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 100 })
  username: string;

  @Column({ length: 200 })
  full_name: string;

  @Exclude()
  @Column()
  password_hash: string;

  @Column({ type: 'varchar', length: 10, default: Role.USER })
  role: Role;

  @Column({ type: 'int', default: 1 })
  active: number;

  @CreateDateColumn()
  created_at: Date;
}
