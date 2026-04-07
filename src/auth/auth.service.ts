import {
  Injectable,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { createHash, randomBytes } from 'crypto';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Verifica hash legado: formato "salt$sha256hex"
   * Onde sha256hex = sha256(salt + "$" + password)
   */
  private verifyLegacyHash(password: string, storedHash: string): boolean {
    const dollarIndex = storedHash.indexOf('$');
    if (dollarIndex === -1) {
      return false;
    }
    const salt = storedHash.substring(0, dollarIndex);
    const expectedHash = storedHash.substring(dollarIndex + 1);

    const computed = createHash('sha256')
      .update(salt + '$' + password)
      .digest('hex');

    return computed === expectedHash;
  }

  /**
   * Detecta se o hash é bcrypt (prefixo $2b$ ou $2a$) ou legado.
   */
  private isBcryptHash(hash: string): boolean {
    return hash.startsWith('$2b$') || hash.startsWith('$2a$');
  }

  /**
   * Verifica a senha contra o hash armazenado (bcrypt ou legado).
   */
  async verifyPassword(password: string, storedHash: string): Promise<boolean> {
    if (this.isBcryptHash(storedHash)) {
      return bcrypt.compare(password, storedHash);
    }
    return this.verifyLegacyHash(password, storedHash);
  }

  /**
   * Gera hash bcrypt para nova senha.
   */
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }

  /**
   * Gera hash legado para compatibilidade (usado apenas em migração se necessário).
   */
  generateLegacyHash(password: string): string {
    const salt = randomBytes(16).toString('hex');
    const hash = createHash('sha256')
      .update(salt + '$' + password)
      .digest('hex');
    return `${salt}$${hash}`;
  }

  /**
   * Login com migração transparente de hash legado para bcrypt.
   */
  async login(dto: LoginDto) {
    const user = await this.userRepository.findOne({
      where: { username: dto.username },
    });

    if (!user) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    if (user.active !== 1) {
      throw new UnauthorizedException('Usuário desativado');
    }

    const passwordValid = await this.verifyPassword(
      dto.password,
      user.password_hash,
    );

    if (!passwordValid) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    // Migração transparente: rehash legado → bcrypt
    if (!this.isBcryptHash(user.password_hash)) {
      this.logger.log(
        `Migrando hash legado para bcrypt para o usuário: ${user.username}`,
      );
      const newHash = await this.hashPassword(dto.password);
      await this.userRepository.update(user.id, { password_hash: newHash });
    }

    const payload = {
      sub: user.id,
      username: user.username,
      role: user.role,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        role: user.role,
      },
    };
  }

  /**
   * Retorna dados do usuário autenticado.
   */
  async getProfile(userId: number) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });
    if (!user) {
      throw new UnauthorizedException('Usuário não encontrado');
    }
    return {
      id: user.id,
      username: user.username,
      full_name: user.full_name,
      role: user.role,
      active: user.active,
      created_at: user.created_at,
    };
  }
}
