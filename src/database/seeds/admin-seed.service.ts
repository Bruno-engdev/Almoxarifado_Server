import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../../users/entities/user.entity';
import { Role } from '../../common/enums/role.enum';

@Injectable()
export class AdminSeedService implements OnModuleInit {
  private readonly logger = new Logger(AdminSeedService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async onModuleInit() {
    const count = await this.userRepository.count();
    if (count === 0) {
      this.logger.log('Nenhum usuário encontrado. Criando admin padrão...');

      const passwordHash = await bcrypt.hash('admin', 12);

      const admin = this.userRepository.create({
        username: 'admin',
        full_name: 'Administrador',
        password_hash: passwordHash,
        role: Role.ADMIN,
        active: 1,
      });

      await this.userRepository.save(admin);
      this.logger.log('Admin padrão criado: username=admin, password=admin');
      this.logger.warn('ALTERE A SENHA DO ADMIN PADRÃO EM PRODUÇÃO!');
    }
  }
}
