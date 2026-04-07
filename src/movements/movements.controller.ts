import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { MovementsService } from './movements.service';
import { CreateMovementDto } from './dto/create-movement.dto';
import { ReturnLoanDto } from './dto/return-loan.dto';
import { MovementQueryDto } from './dto/movement-query.dto';

@Controller('movements')
export class MovementsController {
  constructor(private readonly movementsService: MovementsService) {}

  @Get()
  async findAll(@Query() query: MovementQueryDto) {
    return this.movementsService.findAll(query);
  }

  @Post()
  async create(@Body() dto: CreateMovementDto) {
    return this.movementsService.create(dto);
  }

  @Post(':id/return')
  async returnLoan(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ReturnLoanDto,
  ) {
    return this.movementsService.returnLoan(id, dto);
  }
}
