import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { Movement } from '../movements/entities/movement.entity';
import { Tool } from '../tools/entities/tool.entity';
import { ToolType } from '../tool-types/entities/tool-type.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Movement, Tool, ToolType])],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
