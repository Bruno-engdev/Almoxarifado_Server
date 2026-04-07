import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { User } from '../users/entities/user.entity';
import { Machine } from '../machines/entities/machine.entity';
import { ToolType } from '../tool-types/entities/tool-type.entity';
import { Employee } from '../employees/entities/employee.entity';
import { Tool } from '../tools/entities/tool.entity';
import { ToolParameter } from '../tools/entities/tool-parameter.entity';
import { Movement } from '../movements/entities/movement.entity';
import { ToolStockAlert } from '../notifications/entities/tool-stock-alert.entity';
import { AdminSeedService } from './seeds/admin-seed.service';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: (config.get<string>('DB_TYPE', 'sqlite') as any),
        database: config.get<string>('DB_DATABASE', './almoxarifado.db'),
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get<string>('DB_USERNAME', ''),
        password: config.get<string>('DB_PASSWORD', ''),
        entities: [
          User,
          Machine,
          ToolType,
          Employee,
          Tool,
          ToolParameter,
          Movement,
          ToolStockAlert,
        ],
        synchronize: config.get<string>('DB_SYNCHRONIZE', 'true') === 'true',
        logging: config.get<string>('DB_LOGGING', 'false') === 'true',
      }),
    }),
    TypeOrmModule.forFeature([User]),
  ],
  providers: [AdminSeedService],
  exports: [TypeOrmModule],
})
export class DatabaseModule {}
