import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationsService } from './notifications.service';
import { NotificationsController } from './notifications.controller';
import { ToolStockAlert } from './entities/tool-stock-alert.entity';
import { Tool } from '../tools/entities/tool.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ToolStockAlert, Tool])],
  controllers: [NotificationsController],
  providers: [NotificationsService],
  exports: [NotificationsService],
})
export class NotificationsModule {}
