import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ToolTypesService } from './tool-types.service';
import { ToolTypesController } from './tool-types.controller';
import { ToolType } from './entities/tool-type.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ToolType])],
  controllers: [ToolTypesController],
  providers: [ToolTypesService],
  exports: [ToolTypesService],
})
export class ToolTypesModule {}
