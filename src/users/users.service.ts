import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findAll(): Promise<Omit<User, 'password_hash'>[]> {
    const users = await this.userRepository.find({
      order: { created_at: 'DESC' },
    });
    return users.map(({ password_hash, ...rest }) => rest);
  }

  async findById(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`Usuário #${id} não encontrado`);
    }
    return user;
  }

  async create(dto: CreateUserDto) {
    const existing = await this.userRepository.findOne({
      where: { username: dto.username },
    });
    if (existing) {
      throw new ConflictException('Username já existe');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = this.userRepository.create({
      username: dto.username,
      full_name: dto.full_name,
      password_hash: passwordHash,
      role: dto.role || Role.USER,
    });

    const saved = await this.userRepository.save(user);
    const { password_hash, ...result } = saved;
    return result;
  }

  async update(id: number, dto: UpdateUserDto) {
    const user = await this.findById(id);

    if (dto.full_name !== undefined) {
      user.full_name = dto.full_name;
    }
    if (dto.role !== undefined) {
      user.role = dto.role;
    }
    if (dto.active !== undefined) {
      user.active = dto.active;
    }
    if (dto.password) {
      user.password_hash = await bcrypt.hash(dto.password, 12);
    }

    const saved = await this.userRepository.save(user);
    const { password_hash, ...result } = saved;
    return result;
  }

  async deactivate(id: number, currentUserId: number) {
    if (id === currentUserId) {
      throw new BadRequestException(
        'Administrador não pode se auto-desativar',
      );
    }

    const user = await this.findById(id);
    user.active = 0;
    const saved = await this.userRepository.save(user);
    const { password_hash, ...result } = saved;
    return result;
  }

  async count(): Promise<number> {
    return this.userRepository.count();
  }
}
